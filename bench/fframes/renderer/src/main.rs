// Only the prepared sections are generated, so the helpers of the others go unused.
#![allow(dead_code)]

mod footage;
mod text;
mod three;

use fframes::*;
use fframes_skia_renderer::{SkiaFFramesRenderer, SkiaPipelineConfig, vulkan::SkiaVulkanCtx};
use rayon::iter::{ParallelBridge, ParallelIterator};
use std::{error::Error, path::Path, sync::mpsc};

struct Workload {
    section: &'static str,
    frames: usize,
    three: Option<three::Three>,
    text: Option<text::Layout>,
}

include!("sections.rs");

#[derive(Clone, Copy)]
pub enum Ease {
    Linear,
    InOutSine,
    OutCubic,
}

/// A value at an output frame; `ease` shapes the curve to the next key.
pub struct Key {
    pub frame: f64,
    pub value: f64,
    pub ease: Ease,
}

/// The value of keys in frame order at `frame`, holding before the first and after the last.
pub fn sample(track: &[Key], frame: f64) -> f64 {
    let mut value = track[0].value;
    for pair in track.windows(2) {
        let [from, to] = pair else { unreachable!() };
        if frame <= from.frame {
            break;
        }
        let t = ((frame - from.frame) / (to.frame - from.frame)).min(1.0);
        let eased = match from.ease {
            Ease::Linear => t,
            Ease::InOutSine => sine(t),
            Ease::OutCubic => out_cubic(t),
        };
        value = from.value + (to.value - from.value) * eased;
    }
    value
}

pub fn out_cubic(t: f64) -> f64 {
    1.0 - (1.0 - t).powi(3)
}

pub fn sine(t: f64) -> f64 {
    (1.0 - (std::f64::consts::PI * t).cos()) / 2.0
}

fn progress(index: usize, start: usize, frames: usize) -> f64 {
    (index.saturating_sub(start) as f64 / frames as f64).min(1.0)
}

fn pose(x: f64, y: f64, rotation: f64, sx: f64, sy: f64) -> String {
    format!("translate({x:.4} {y:.4}) rotate({rotation:.4}) scale({sx:.6} {sy:.6})")
}

enum Lane {
    /// An encoder and its options, as `name=value` pairs.
    Video { codec: String, settings: Vec<(String, String)> },
    Frames,
    Still(usize),
}

const USAGE: &str = "usage: bench-fframes SECTION video OUTPUT ENCODER NAME=VALUE[,NAME=VALUE...] [WORKERS] | SECTION frames DIRECTORY [WORKERS] | SECTION still PNG FRAME";

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args == ["--version"] {
        println!("fframes 1.4.4 (8309eb9c90d8fd38e21999422994394cc471cb1b), Skia Vulkan");
        return Ok(());
    }
    let [section, lane, output, rest @ ..] = &args[..] else {
        return Err(USAGE.into());
    };
    let (lane, workers) = match (lane.as_str(), rest) {
        ("video", [codec, options, workers @ ..]) if workers.len() <= 1 => (
            Lane::Video {
                codec: codec.clone(),
                settings: options
                    .split(',')
                    .map(|pair| {
                        let (name, value) = pair.split_once('=').ok_or(USAGE)?;
                        Ok((name.to_owned(), value.to_owned()))
                    })
                    .collect::<Result<_, &str>>()?,
            },
            workers.first(),
        ),
        ("frames", workers) if workers.len() <= 1 => (Lane::Frames, workers.first()),
        ("still", [frame]) => (Lane::Still(frame.parse()?), None),
        _ => return Err(USAGE.into()),
    };
    // fframes sizes its pipeline from the global thread pool.
    if let Some(workers) = workers {
        let workers: usize = workers.parse()?;
        if workers == 0 {
            return Err("workers must be positive".into());
        }
        rayon::ThreadPoolBuilder::new()
            .num_threads(workers)
            .build_global()?;
    }

    let root = std::env::current_dir()?;
    let workload = load(section, &root)?;
    let assets = MediaDirectory::read_folder(root.join("assets"))?;
    let fonts = assets.process_media_source()?;
    let footage = (section == "video")
        .then(|| MediaDirectory::read_folder(root.join("video")))
        .transpose()?;
    let clips = match &footage {
        Some(footage) => footage.process_media_source_with_options(MediaProcessingOptions {
            decode_video_audio: false,
        })?,
        None => Default::default(),
    };
    let media =
        CombinedMediaProvider::from([&fonts as &dyn MediaProvider, &clips as &dyn MediaProvider]);
    let mut options = RenderOptions {
        media: Some(&media),
        load_system_fonts: false,
        ..Default::default()
    };
    let backend = SkiaVulkanCtx::new(Workload::WIDTH, Workload::HEIGHT)?;
    if let Some(three) = &workload.three {
        let path = if three.uses_gpu() { "wgpu" } else { "CPU" };
        eprintln!("fframes Vulkan Skia, 3D scene path: {path}");
    }
    let renderer = SkiaFFramesRenderer::new(SkiaPipelineConfig::default(), &backend);

    match lane {
        Lane::Video { codec, settings } => {
            let params: Vec<(&str, &str)> = settings
                .iter()
                .map(|(name, value)| (name.as_str(), value.as_str()))
                .collect();
            options.video_encoder_options = EncoderOptions {
                preferred_encoder: Some(&codec),
                codec_params: Some(&params),
                color_matrix: pix_fmt::YuvMatrix::Bt709,
                ..Default::default()
            };
            render(Path::new(output), &workload, renderer, &options)?;
        }
        Lane::Frames | Lane::Still(_) => {
            let mut preview = Previewer::new(&workload, &options)?
                .with_svgr_rasterizer(renderer.svgr_rasterizer());
            let mut draw = renderer
                .frame_renderer()
                .ok_or("the Skia backend has no frame renderer")?;
            if let Lane::Still(index) = lane {
                preview.render(index, &mut draw)?.save_png(output)?;
            } else {
                write_frames(&mut preview, &mut draw, workload.frames, Path::new(output))?;
            }
        }
    }
    Ok(())
}

/// Draws every frame on this thread while the thread pool compresses the PNGs.
fn write_frames<'a, 'media: 'a>(
    preview: &mut Previewer<'a, 'media, Workload>,
    draw: &mut dyn FrameRenderer,
    frames: usize,
    directory: &Path,
) -> FFramesRendererResult<()> {
    let (sender, receiver) = mpsc::sync_channel::<(usize, RgbaFrame)>(rayon::current_num_threads());
    std::thread::scope(|scope| {
        let writer = scope.spawn(|| {
            receiver.into_iter().par_bridge().try_for_each(|(index, pixels)| {
                pixels.save_png(directory.join(format!("{index:04}.png")))
            })
        });
        let drawn = preview.render_each(&(0..frames).collect::<Vec<_>>(), draw, |index, pixels| {
            sender
                .send((index, pixels))
                .map_err(|_| FFramesRendererError::Custom("the PNG writer stopped".to_owned()))
        });
        drop(sender);
        let written = writer.join().expect("the PNG writer panicked");
        written.and(drawn)
    })
}

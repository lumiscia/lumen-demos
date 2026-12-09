mod three;

use fframes::*;
use fframes_skia_renderer::{
    SkiaFFramesRenderer, SkiaFrameRenderer, SkiaPipelineConfig, vulkan::SkiaVulkanCtx,
};
use std::{error::Error, ops::Range, path::Path};

struct Workload {
    section: String,
    frames: usize,
    three: Option<three::Three>,
}

include!("sections.rs");

fn pose(x: f64, y: f64, rotation: f64, sx: f64, sy: f64) -> String {
    format!("translate({x:.4} {y:.4}) rotate({rotation:.4}) scale({sx:.6} {sy:.6})")
}

fn progress(index: usize, start: usize, frames: usize) -> f64 {
    (index.saturating_sub(start) as f64 / frames as f64).min(1.0)
}

fn out_cubic(t: f64) -> f64 {
    1.0 - (1.0 - t).powi(3)
}

fn sine(t: f64) -> f64 {
    (1.0 - (std::f64::consts::PI * t).cos()) / 2.0
}

fn clip(
    frame: &Frame,
    ctx: &FFramesContext<'_, '_>,
    file: &str,
    range: Range<usize>,
    from: f64,
    rate: f64,
) -> Option<media::ImageData<'static>> {
    if !range.contains(&frame.index) {
        return None;
    }
    let seconds = from + (frame.index - range.start) as f64 / Workload::FPS as f64 * rate;
    let snapped = (seconds * 24.0 + 1e-8).floor() / 24.0;
    Some(
        frame
            .video_frame_at(ctx, file, snapped, None)
            .unwrap_or_else(|| panic!("Could not decode {file} at {snapped:.4}s"))
            .into_image(),
    )
}

#[allow(clippy::too_many_arguments)]
fn block<'a>(
    frame: &mut Frame,
    ctx: &FFramesContext<'a, '_>,
    x: i32,
    y: i32,
    width: usize,
    spacing: i32,
    line_height: i32,
    tracking: f64,
    font: FontQuery<'a>,
    fill: &'a str,
    paragraphs: &[&'a str],
) -> Svgr<'a> {
    let mut y = y + (font.size as f64 * 0.95) as i32;
    paragraphs.iter().map(|&paragraph| {
        let options = BreakLinesOpts {
            font, width, x, y,
            line_height: line_height as f32 / font.size as f32,
            fill,
            ..Default::default()
        };
        let element = if width == 0 {
            svgr!(<text x={x} y={y} font-family={font.family} font-size={font.size} font-weight={font.weight as usize} letter-spacing={tracking} fill={fill}>{paragraph}</text>)
        } else {
            let wrapped = frame.text_break_lines_structure(ctx, paragraph, options)
                .expect("column font must be staged");
            y += (wrapped.lines.len() as i32 - 1) * line_height;
            wrapped.as_svgr(options)
        };
        y += line_height + spacing;
        element
    }).collect()
}

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<_> = std::env::args().skip(1).collect();
    if args == ["--version"] {
        println!("fframes 1.4.4 (8309eb9c90d8fd38e21999422994394cc471cb1b), Skia Vulkan");
        return Ok(());
    }
    let [section, lane, output, extra @ ..] = &args[..] else {
        return Err("usage: bench-fframes SECTION video OUTPUT CODEC CRF PRESET [WORKERS] | SECTION frames DIRECTORY [WORKERS] | SECTION still PNG FRAME".into());
    };
    let (index, encoder, workers) = match (lane.as_str(), extra) {
        ("video", [codec, crf, preset, rest @ ..]) if rest.len() <= 1 => (
            None,
            Some((codec.as_str(), crf.as_str(), preset.as_str())),
            rest.first(),
        ),
        ("frames", rest) if rest.len() <= 1 => (None, None, rest.first()),
        ("still", [frame]) => (Some(frame.parse::<usize>()?), None, None),
        _ => return Err("invalid render arguments".into()),
    };
    let workers = workers.map(|value| value.parse::<usize>()).transpose()?;
    if let Some(workers) = workers {
        if workers == 0 {
            return Err("workers must be positive".into());
        }
        rayon::ThreadPoolBuilder::new()
            .num_threads(workers)
            .build_global()?;
    }
    let (_, frames) = SECTIONS
        .iter()
        .find(|(name, _)| name == section)
        .ok_or("unknown section")?;
    let root = std::env::current_dir()?;
    let video = Workload {
        section: section.clone(),
        frames: *frames,
        three: (section == "3d")
            .then(|| three::Three::load(&root))
            .transpose()?,
    };
    let media_dir = MediaDirectory::read_folder(root.join("assets"))?;
    let fonts = media_dir.process_media_source()?;
    let video_dir = (section == "video")
        .then(|| MediaDirectory::read_folder(root.join("video")))
        .transpose()?;
    let clips = video_dir
        .as_ref()
        .map(|dir| {
            dir.process_media_source_with_options(MediaProcessingOptions {
                decode_video_audio: false,
            })
        })
        .transpose()?
        .unwrap_or_default();
    let media =
        CombinedMediaProvider::from([&fonts as &dyn MediaProvider, &clips as &dyn MediaProvider]);
    let mut options = RenderOptions {
        media: Some(&media),
        load_system_fonts: false,
        ..Default::default()
    };
    let backend = SkiaVulkanCtx::new(Workload::WIDTH, Workload::HEIGHT)?;
    let scene_path = video
        .three
        .as_ref()
        .map(|three| if three.uses_gpu() { "wgpu" } else { "CPU" });
    eprintln!(
        "fframes Vulkan Skia, 3D scene path: {}",
        scene_path.unwrap_or("n/a")
    );
    let config = SkiaPipelineConfig::default();
    let renderer = SkiaFFramesRenderer::new(config, &backend);
    if let Some((codec, crf, preset)) = encoder {
        let params = [("crf", crf), ("preset", preset)];
        options.video_encoder_options = EncoderOptions {
            preferred_encoder: Some(codec),
            codec_params: Some(&params),
            color_matrix: pix_fmt::YuvMatrix::Bt709,
            ..Default::default()
        };
        render(Path::new(output), &video, renderer, &options)?;
    } else {
        let mut preview =
            Previewer::new(&video, &options)?.with_svgr_rasterizer(renderer.svgr_rasterizer());
        let mut draw = SkiaFrameRenderer::new(&backend).with_cache_config(config.cache);
        if let Some(index) = index {
            preview.render(index, &mut draw)?.save_png(output)?;
        } else {
            preview.render_each(
                &(0..*frames).collect::<Vec<_>>(),
                &mut draw,
                |index, pixels| pixels.save_png(Path::new(output).join(format!("{index:04}.png"))),
            )?;
        }
    }
    Ok(())
}

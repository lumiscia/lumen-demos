use fframes::{Clip, FFramesContext, Frame, media::ImageData};

/// A run of a video file on screen: `frames` output frames from `start`, opening on second
/// `from` of the file and playing at `rate`.
pub struct Run {
    pub file: &'static str,
    pub start: usize,
    pub frames: usize,
    pub from: f64,
    pub rate: f64,
}

/// The frame rate of every workload clip. fframes reads no video metadata from a media folder.
const SOURCE_FPS: f64 = 24.0;

/// Seconds between the times a clip asks for and the source frame grid. It is above the
/// decoder's rounding of seconds to stream timestamps and below 1/120 s, the closest a 30 fps
/// output frame at full or half speed comes to a 24 fps source frame without landing on it.
const MARGIN: f64 = 0.001;

impl Run {
    /// The run as an fframes clip, which gets its own decoder and reads forward through the
    /// file on each worker. A clip shows the first source frame at or after each output time,
    /// while the workload holds each source frame until the next one starts, so the clip opens
    /// just under one source frame early: each output time then shows the frame that started
    /// last.
    fn clip(&self, fps: usize) -> Clip<'static> {
        let start = self.from - 1.0 / SOURCE_FPS + MARGIN;
        let seconds = self.frames as f64 / fps as f64 * self.rate;
        Clip::new(self.file, start..start + seconds)
            .speed(self.rate as f32)
            .at(self.start as f32 / fps as f32)
    }

    /// The run's source frame on `frame`, resized to `width` when given. `None` outside the run.
    pub fn image(
        &self,
        frame: &Frame,
        ctx: &FFramesContext<'_, '_>,
        width: Option<u32>,
    ) -> Option<ImageData<'static>> {
        if !(self.start..self.start + self.frames).contains(&frame.index) {
            return None;
        }
        let clip = self.clip(frame.fps);
        let image = match width {
            Some(width) => clip.image_at_width(frame, ctx, width),
            None => clip.image(frame, ctx),
        };
        Some(image.unwrap_or_else(|| panic!("could not decode {} on frame {}", self.file, frame.index)))
    }
}

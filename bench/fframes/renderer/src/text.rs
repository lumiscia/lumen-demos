use fframes::usvgr::{self, Font, FontFamily, FontResolver, FontStretch, FontStyle, fontdb};
use fframes::{Svgr, svgr};
use std::path::Path;

pub struct Style {
    pub family: &'static str,
    pub size: f64,
    pub weight: u16,
    pub line_height: f64,
    pub letter_spacing: f64,
    /// The first baseline below the top of a line box.
    pub baseline: f64,
    pub fill: &'static str,
}

/// Paragraphs placed by the top left of their first line box, wrapped at `width` when it is set.
pub struct Block {
    pub style: Style,
    pub x: f64,
    pub y: f64,
    pub width: Option<f64>,
    /// The extra gap after each paragraph.
    pub paragraph_spacing: f64,
    pub paragraphs: &'static [&'static str],
}

pub struct Line {
    style: &'static Style,
    x: f64,
    y: f64,
    text: String,
}

impl Line {
    pub fn svgr(&self) -> Svgr<'_> {
        let style = self.style;
        svgr!(<text x={self.x} y={self.y} font-family={style.family} font-size={style.size} font-weight={style.weight as usize} letter-spacing={style.letter_spacing} fill={style.fill}>{self.text.as_str()}</text>)
    }
}

pub struct Glyph {
    pub text: &'static str,
    pub x: f64,
    pub advance: f64,
}

/// Text laid out once before the first frame.
pub struct Layout {
    pub lines: Vec<Line>,
    pub glyphs: Vec<Glyph>,
}

/// Measures text with the shaping that the SVG text layout runs: kerning and variable weights.
pub struct Measure {
    fonts: fontdb::Database,
    resolver: FontResolver<'static>,
}

impl Measure {
    pub fn new(fonts: &Path) -> Self {
        let mut database = fontdb::Database::new();
        database.load_fonts_dir(fonts);
        Self {
            fonts: database,
            resolver: FontResolver::default(),
        }
    }

    /// The width of `text` set on one line, without the letter spacing after its last glyph.
    pub fn width(&self, style: &Style, text: &str) -> f64 {
        let font = Font::new(
            vec![FontFamily::Named(style.family.to_owned())],
            FontStyle::Normal,
            FontStretch::Normal,
            style.weight,
            Vec::new(),
        );
        let advance = usvgr::text_advance(
            text,
            &font,
            style.size as f32,
            &self.resolver,
            &self.fonts,
            None,
        )
        .unwrap_or_else(|| panic!("{} must be staged", style.family));
        let glyphs = text.chars().count().saturating_sub(1);
        f64::from(advance) + style.letter_spacing * glyphs as f64
    }

    /// Greedy word wrapping of every paragraph, one `Line` per line box.
    pub fn lines(&self, block: &'static Block) -> Vec<Line> {
        let style = &block.style;
        let mut lines = Vec::new();
        let mut top = block.y;
        let mut push = |text: String, top: f64| {
            lines.push(Line {
                style,
                x: block.x,
                y: top + style.baseline,
                text,
            });
        };
        for paragraph in block.paragraphs {
            let mut line = String::new();
            for word in paragraph.split_whitespace() {
                let candidate = if line.is_empty() {
                    word.to_owned()
                } else {
                    format!("{line} {word}")
                };
                let overflows = block
                    .width
                    .is_some_and(|width| self.width(style, &candidate) > width);
                if overflows && !line.is_empty() {
                    push(std::mem::replace(&mut line, word.to_owned()), top);
                    top += style.line_height;
                } else {
                    line = candidate;
                }
            }
            push(line, top);
            top += style.line_height + block.paragraph_spacing;
        }
        lines
    }

    /// Each character of `text` set on its own, unkerned, from `x`.
    pub fn glyphs(&self, style: &Style, text: &'static str, x: f64) -> Vec<Glyph> {
        let mut x = x;
        text.char_indices()
            .map(|(offset, ch)| {
                let text = &text[offset..offset + ch.len_utf8()];
                let advance = self.width(style, text);
                let glyph = Glyph { text, x, advance };
                x += advance + style.letter_spacing;
                glyph
            })
            .collect()
    }
}

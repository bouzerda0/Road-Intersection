use sdl2::pixels::Color;
use sdl2::rect::Rect;
use sdl2::render::Canvas;
use sdl2::video::Window;

use crate::config::{INTER_MAX, INTER_MIN, LANE_WIDTH, ROAD_WIDTH, WIN};
use crate::path;
use crate::types::{Direction, Route};
use crate::world::World;

pub fn draw(canvas: &mut Canvas<Window>, world: &World) -> Result<(), String> {
    canvas.set_draw_color(Color::RGB(34, 48, 38));
    canvas.clear();

    draw_roads(canvas)?;
    draw_lights(canvas, world)?;
    draw_vehicles(canvas, world)?;

    canvas.present();
    Ok(())
}

fn draw_roads(canvas: &mut Canvas<Window>) -> Result<(), String> {
    canvas.set_draw_color(Color::RGB(48, 52, 58));
    canvas.fill_rect(Rect::new(INTER_MIN, 0, ROAD_WIDTH as u32, WIN))?;
    canvas.fill_rect(Rect::new(0, INTER_MIN, WIN, ROAD_WIDTH as u32))?;

    canvas.set_draw_color(Color::RGB(220, 200, 90));
    let center = INTER_MIN + LANE_WIDTH;
    let mut pos = 10;
    while pos < INTER_MIN - 16 {
        canvas.fill_rect(Rect::new(center - 1, pos, 2, 16))?;
        canvas.fill_rect(Rect::new(pos, center - 1, 16, 2))?;
        pos += 32;
    }

    pos = INTER_MAX + 10;
    while pos < WIN as i32 - 16 {
        canvas.fill_rect(Rect::new(center - 1, pos, 2, 16))?;
        canvas.fill_rect(Rect::new(pos, center - 1, 16, 2))?;
        pos += 32;
    }

    canvas.set_draw_color(Color::RGB(235, 235, 235));
    let line_len = (LANE_WIDTH - 4) as u32;
    canvas.fill_rect(Rect::new(INTER_MIN + 2, INTER_MIN - 4, line_len, 4))?;
    canvas.fill_rect(Rect::new(center + 2, INTER_MAX, line_len, 4))?;
    canvas.fill_rect(Rect::new(INTER_MIN - 4, center + 2, 4, line_len))?;
    canvas.fill_rect(Rect::new(INTER_MAX, INTER_MIN + 2, 4, line_len))?;

    Ok(())
}

fn draw_lights(canvas: &mut Canvas<Window>, world: &World) -> Result<(), String> {
    let spots = [
        (Direction::North, INTER_MIN - 32, INTER_MIN - 32),
        (Direction::South, INTER_MAX + 8, INTER_MAX + 8),
        (Direction::West, INTER_MIN - 32, INTER_MAX + 8),
        (Direction::East, INTER_MAX + 8, INTER_MIN - 32),
    ];

    for (dir, x, y) in spots {
        canvas.set_draw_color(Color::RGB(20, 22, 26));
        canvas.fill_rect(Rect::new(x, y, 24, 24))?;

        if world.lights.is_green(dir) {
            canvas.set_draw_color(Color::RGB(50, 215, 95));
        } else {
            canvas.set_draw_color(Color::RGB(225, 55, 55));
        }
        canvas.fill_rect(Rect::new(x + 4, y + 4, 16, 16))?;
    }

    Ok(())
}

fn draw_vehicles(canvas: &mut Canvas<Window>, world: &World) -> Result<(), String> {
    for v in &world.vehicles {
        let color = match v.route {
            Route::Left => Color::RGB(60, 140, 255),
            Route::Straight => Color::RGB(245, 245, 245),
            Route::Right => Color::RGB(250, 205, 50),
        };

        let (w, h) = path::size(v.direction, v.route, v.distance);
        let rx = (v.x - w as f32 / 2.0) as i32;
        let ry = (v.y - h as f32 / 2.0) as i32;
        let rect = Rect::new(rx, ry, w, h);

        canvas.set_draw_color(color);
        canvas.fill_rect(rect)?;
        canvas.set_draw_color(Color::RGB(20, 22, 26));
        canvas.draw_rect(rect)?;
    }

    Ok(())
}

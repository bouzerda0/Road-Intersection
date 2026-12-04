mod config;
mod lights;
mod path;
mod render;
mod types;
mod vehicle;
mod world;

use std::time::Duration;

use sdl2::event::Event;
use sdl2::keyboard::Keycode;

use crate::config::WIN;
use crate::types::Direction;
use crate::world::World;

fn main() -> Result<(), String> {
    let sdl = sdl2::init()?;
    let video = sdl.video()?;

    let window = video
        .window("Road Intersection", WIN, WIN)
        .position_centered()
        .build()
        .map_err(|e| e.to_string())?;

    let mut canvas = window
        .into_canvas()
        .present_vsync()
        .build()
        .map_err(|e| e.to_string())?;

    let mut events = sdl.event_pump()?;
    let mut world = World::new();

    'running: loop {
        for event in events.poll_iter() {
            match event {
                Event::Quit { .. }
                | Event::KeyDown {
                    keycode: Some(Keycode::Escape),
                    ..
                } => break 'running,
                Event::KeyDown {
                    keycode: Some(Keycode::Up),
                    repeat: false,
                    ..
                } => world.spawn(Direction::South),
                Event::KeyDown {
                    keycode: Some(Keycode::Down),
                    repeat: false,
                    ..
                } => world.spawn(Direction::North),
                Event::KeyDown {
                    keycode: Some(Keycode::Right),
                    repeat: false,
                    ..
                } => world.spawn(Direction::West),
                Event::KeyDown {
                    keycode: Some(Keycode::Left),
                    repeat: false,
                    ..
                } => world.spawn(Direction::East),
                Event::KeyDown {
                    keycode: Some(Keycode::R),
                    repeat: false,
                    ..
                } => world.spawn_random(),
                _ => {}
            }
        }

        world.update();
        render::draw(&mut canvas, &world)?;
        std::thread::sleep(Duration::from_millis(16));
    }

    Ok(())
}

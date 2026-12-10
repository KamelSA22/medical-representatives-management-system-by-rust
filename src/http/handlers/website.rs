use laravel::inertia::{self, Page};

pub async fn home() -> Page {
    inertia::render("Website/Home", ())
}

pub async fn about() -> Page {
    inertia::render("Website/About", ())
}

pub async fn contact() -> Page {
    inertia::render("Website/Contact", ())
}

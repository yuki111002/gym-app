use hmac::{Hmac, KeyInit, Mac};
use laravel::prelude::Dates;
use sha2::Sha256;

const FALLBACK_KEY: &str = "gymbro-dev-fallback-key";

pub fn current_date_iso() -> String {
    laravel::now().format("%Y-%m-%d")
}

pub fn current_token() -> String {
    token_for_date(&current_date_iso())
}

pub fn token_for_date(date_iso: &str) -> String {
    let config = laravel::config();
    let key = config.app.key.as_deref().unwrap_or(FALLBACK_KEY);

    let mut mac = Hmac::<Sha256>::new_from_slice(key.as_bytes()).expect("HMAC accepts keys of any length");
    mac.update(b"gymbro-attendance:");
    mac.update(date_iso.as_bytes());

    let digest = mac.finalize().into_bytes();
    let short_sig = hex::encode(&digest[..8]).to_uppercase();

    format!("GYM-{date_iso}-{short_sig}")
}

pub fn is_valid_today(submitted: &str) -> bool {
    let expected = current_token();
    let candidate = submitted.trim().to_ascii_uppercase();

    constant_time_eq(expected.as_bytes(), candidate.as_bytes())
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }

    let mut diff = 0u8;
    for (left, right) in a.iter().zip(b.iter()) {
        diff |= left ^ right;
    }

    diff == 0
}

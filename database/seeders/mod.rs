use laravel::db::seeder;
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Product, ServicePackage, Subscription, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let monthly = ServicePackage::first_or_create(
        ServicePackage::name.eq("Monthly Gym Membership"),
        create!(ServicePackage {
            name: "Monthly Gym Membership",
            package_type: "membership",
            description: "Full access to gym floor, free weights, cardio zone, and locker rooms for 30 days.",
            duration_days: 30,
            price_cents: 4900,
            is_active: true,
        }),
    )
    .await?;

    let quarterly = ServicePackage::first_or_create(
        ServicePackage::name.eq("3-Month Membership"),
        create!(ServicePackage {
            name: "3-Month Membership",
            package_type: "membership",
            description: "90 days of unlimited gym access with discounted quarterly pricing.",
            duration_days: 90,
            price_cents: 12900,
            is_active: true,
        }),
    )
    .await?;

    let coaching = ServicePackage::first_or_create(
        ServicePackage::name.eq("1-on-1 Coaching Package"),
        create!(ServicePackage {
            name: "1-on-1 Coaching Package",
            package_type: "coaching",
            description: "Personalized training plan and weekly 1-on-1 coaching sessions for 30 days.",
            duration_days: 30,
            price_cents: 14900,
            is_active: true,
        }),
    )
    .await?;

    User::first_or_create(
        User::email.eq("staff@gymbro.test"),
        create!(User {
            name: "Front Desk Staff",
            email: "staff@gymbro.test",
            role: "personnel",
            email_verified_at: laravel::now(),
            password: "password",
        }),
    )
    .await?;

    let alex = User::first_or_create(
        User::email.eq("alex@gymbro.test"),
        create!(User {
            name: "Alex Rivera",
            email: "alex@gymbro.test",
            role: "member",
            email_verified_at: laravel::now(),
            password: "password",
        }),
    )
    .await?;

    let jordan = User::first_or_create(
        User::email.eq("jordan@gymbro.test"),
        create!(User {
            name: "Jordan Lee",
            email: "jordan@gymbro.test",
            role: "member",
            email_verified_at: laravel::now(),
            password: "password",
        }),
    )
    .await?;

    let samira = User::first_or_create(
        User::email.eq("samira@gymbro.test"),
        create!(User {
            name: "Samira Patel",
            email: "samira@gymbro.test",
            role: "member",
            email_verified_at: laravel::now(),
            password: "password",
        }),
    )
    .await?;

    let now = laravel::now();

    if !Subscription::query()
        .filter(Subscription::user_id.eq(alex.id))
        .exists()
        .await?
    {
        create!(Subscription {
            user_id: alex.id,
            service_package_id: monthly.id,
            status: "active",
            starts_at: now.minus(5.days()).timestamp(),
            ends_at: now.plus(25.days()).timestamp(),
        })
        .await?;
    }

    if !Subscription::query()
        .filter(Subscription::user_id.eq(jordan.id))
        .exists()
        .await?
    {
        create!(Subscription {
            user_id: jordan.id,
            service_package_id: coaching.id,
            status: "pending",
        })
        .await?;
    }

    if !Subscription::query()
        .filter(Subscription::user_id.eq(samira.id))
        .exists()
        .await?
    {
        create!(Subscription {
            user_id: samira.id,
            service_package_id: quarterly.id,
            status: "expired",
            starts_at: now.minus(100.days()).timestamp(),
            ends_at: now.minus(10.days()).timestamp(),
        })
        .await?;
    }

    let seed_products = [
        (
            "Gym Bro Oversized Pump Tee",
            "merch",
            "Heavyweight 240gsm cotton pump cover with dropped shoulders.",
            3200,
            25,
            "Black / L",
        ),
        (
            "High-Waist Performance Leggings",
            "merch",
            "Squat-proof four-way stretch compression leggings.",
            5400,
            18,
            "Charcoal / M",
        ),
        (
            "Heavy-Duty Lifting Straps",
            "merch",
            "Padded cotton figure-8 wrist straps for heavy pulls.",
            1800,
            40,
            "One Size",
        ),
        (
            "Creatine Monohydrate 300g",
            "supplement",
            "Pure micronized creatine monohydrate for strength and power.",
            2900,
            30,
            "Unflavored / 60 Servings",
        ),
        (
            "Whey Protein Isolate",
            "supplement",
            "27g fast-digesting isolate protein per scoop with minimal carbs.",
            5900,
            15,
            "Double Chocolate / 2lb",
        ),
        (
            "High-Stim Pre-Workout",
            "supplement",
            "Clean energy, focus, and pump formula for intense training.",
            4200,
            20,
            "Blood Orange / 30 Servings",
        ),
    ];

    for (name, category, description, price_cents, stock, variant) in seed_products {
        Product::first_or_create(
            Product::name.eq(name),
            create!(Product {
                name: name,
                category: category,
                description: description,
                price_cents: price_cents,
                stock: stock,
                variant: variant,
                is_active: true,
            }),
        )
        .await?;
    }

    Ok(())
}

# backend/Trip_planner/api/management/commands/seed_data.py

from django.core.management.base import BaseCommand
from api.models import (
    Destination,
    Place,
    Hotel,
    Restaurant,
    Transport
)


class Command(BaseCommand):
    help = "Seed complete Smart Trip Planner data"

    def handle(self, *args, **kwargs):

        self.stdout.write("Clearing old data...")

        Transport.objects.all().delete()
        Place.objects.all().delete()
        Hotel.objects.all().delete()
        Restaurant.objects.all().delete()
        Destination.objects.all().delete()

        # ==================================================
        # DESTINATIONS
        # ==================================================

        locations = [
    {
        "name": "Goa",
        "state": "Goa",
        "description": "Famous beaches and nightlife.",
        "latitude": 15.2993,
        "longitude": 74.1240,
        "best_time_to_visit": "November to February",
        "image_url": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800",
    },
    {
        "name": "Jaipur",
        "state": "Rajasthan",
        "description": "Pink City of India.",
        "latitude": 26.9124,
        "longitude": 75.7873,
        "best_time_to_visit": "October to March",
        "image_url": "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800",
    },
    {
        "name": "Kerala",
        "state": "Kerala",
        "description": "Backwaters and greenery.",
        "latitude": 9.4981,
        "longitude": 76.3388,
        "best_time_to_visit": "September to March",
        "image_url": "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800",
    },
    {
        "name": "Agra",
        "state": "Uttar Pradesh",
        "description": "Home of Taj Mahal.",
        "latitude": 27.1767,
        "longitude": 78.0081,
        "best_time_to_visit": "October to March",
        "image_url": "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800",
    },
    {
        "name": "Manali",
        "state": "Himachal Pradesh",
        "description": "Snow mountains and adventure.",
        "latitude": 32.2396,
        "longitude": 77.1887,
        "best_time_to_visit": "October to June",
        "image_url": "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800",
    },
    {
        "name": "Mumbai",
        "state": "Maharashtra",
        "description": "City of dreams.",
        "latitude": 19.0760,
        "longitude": 72.8777,
        "best_time_to_visit": "November to February",
        "image_url": "https://images.unsplash.com/photo-1595658658481-d53d3f999875?w=800",
    },
]

        created_destinations = {}

        for item in locations:
            obj = Destination.objects.create(**item)
            created_destinations[obj.name] = obj

        # ==================================================
        # PLACES / HOTELS / RESTAURANTS
        # ==================================================

        for name, dest in created_destinations.items():

            # 5 Places
            for i in range(1, 6):
                Place.objects.create(
                    destination=dest,
                    name=f"{name} Attraction {i}",
                    description=f"Popular tourist attraction {i} in {name}.",
                    visit_duration_hours=2,
                    entry_fee=100,
                    latitude=dest.latitude + (i * 0.01),
                    longitude=dest.longitude + (i * 0.01),
                    category="sightseeing"
                )

            # Hotels
            Hotel.objects.create(
                destination=dest,
                name=f"{name} Budget Inn",
                category="budget",
                price_per_night=1200,
                rating=4.0,
                amenities="WiFi, AC",
                address=f"{name} Main Road",
                latitude=dest.latitude + 0.02,
                longitude=dest.longitude + 0.02,
                available_rooms=15
            )

            Hotel.objects.create(
                destination=dest,
                name=f"{name} Grand Hotel",
                category="mid",
                price_per_night=3500,
                rating=4.4,
                amenities="WiFi, Pool, Breakfast",
                address=f"{name} Center",
                latitude=dest.latitude + 0.03,
                longitude=dest.longitude + 0.03,
                available_rooms=10
            )

            Hotel.objects.create(
                destination=dest,
                name=f"{name} Royal Palace",
                category="luxury",
                price_per_night=8500,
                rating=4.8,
                amenities="Spa, Pool, WiFi",
                address=f"{name} Premium Zone",
                latitude=dest.latitude + 0.04,
                longitude=dest.longitude + 0.04,
                available_rooms=8
            )

            # Restaurants
            Restaurant.objects.create(
                destination=dest,
                name=f"{name} Food Court",
                cuisine="multi_cuisine",
                avg_cost_per_person=300,
                rating=4.2,
                address=f"{name} Market",
                latitude=dest.latitude + 0.05,
                longitude=dest.longitude + 0.05,
                is_veg=False
            )

            Restaurant.objects.create(
                destination=dest,
                name=f"{name} Veg Delight",
                cuisine="south_indian",
                avg_cost_per_person=250,
                rating=4.3,
                address=f"{name} Street",
                latitude=dest.latitude + 0.06,
                longitude=dest.longitude + 0.06,
                is_veg=True
            )

            Restaurant.objects.create(
                destination=dest,
                name=f"{name} Premium Dine",
                cuisine="continental",
                avg_cost_per_person=700,
                rating=4.7,
                address=f"{name} Premium Area",
                latitude=dest.latitude + 0.07,
                longitude=dest.longitude + 0.07,
                is_veg=False
            )

        # ==================================================
        # FULL TRANSPORT DATA
        # ==================================================

        city_names = list(created_destinations.keys())

        transport_count = 0

        for origin in city_names:
            for destination in city_names:

                if origin == destination:
                    continue

                transport_options = [
                    ("flight", f"{origin} Airways", "08:00 AM", 2, 4200, 120),
                    ("train", f"{origin}-{destination} Express", "09:30 PM", 10, 1400, 200),
                    ("bus", f"{origin} Travels", "07:00 PM", 14, 900, 40),
                ]

                for (
                    t_type,
                    operator,
                    dep_time,
                    duration,
                    price,
                    seats
                ) in transport_options:

                    Transport.objects.create(
                        origin_dest=created_destinations[origin],
                        destination_dest=created_destinations[destination],
                        origin_city=origin,
                        destination_city=destination,
                        transport_type=t_type,
                        operator=operator,
                        departure_time=dep_time,
                        duration_hours=duration,
                        price=price,
                        available_seats=seats
                    )

                    transport_count += 1

        # ==================================================
        # FINAL COUNT
        # ==================================================

        self.stdout.write(self.style.SUCCESS("================================"))
        self.stdout.write(self.style.SUCCESS("Seed Complete Successfully"))
        self.stdout.write(self.style.SUCCESS(f"Destinations : {Destination.objects.count()}"))
        self.stdout.write(self.style.SUCCESS(f"Places       : {Place.objects.count()}"))
        self.stdout.write(self.style.SUCCESS(f"Hotels       : {Hotel.objects.count()}"))
        self.stdout.write(self.style.SUCCESS(f"Restaurants  : {Restaurant.objects.count()}"))
        self.stdout.write(self.style.SUCCESS(f"Transport    : {transport_count}"))
        self.stdout.write(self.style.SUCCESS("================================"))
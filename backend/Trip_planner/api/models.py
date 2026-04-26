from django.db import models

# Create your models here.
"""
Database models for Smart Trip Planner.

Tables:
    Destination  – Indian cities/regions available for planning
    Place        – Tourist attractions within a destination
    Hotel        – Hotels within a destination (budget/mid/luxury)
    Restaurant   – Restaurants within a destination
    Transport    – Bus / Train / Flight routes between cities
    TripPlan     – A generated trip plan saved by a user
    Booking      – A hotel or transport booking made by a user
"""


from django.contrib.auth.models import User
import random
import string


# ─── Destination ───────────────────────────────────────────────────────────────

class Destination(models.Model):
    name               = models.CharField(max_length=200)
    state              = models.CharField(max_length=100)
    description        = models.TextField()
    image_url          = models.URLField(max_length=500,blank=True,null=True)
    latitude           = models.FloatField(default=0.0)
    longitude          = models.FloatField(default=0.0)
    best_time_to_visit = models.CharField(max_length=100, blank=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name}, {self.state}"


# ─── Place ─────────────────────────────────────────────────────────────────────

class Place(models.Model):
    destination          = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='places')
    name                 = models.CharField(max_length=200)
    description          = models.TextField()
    visit_duration_hours = models.FloatField(default=2.0)
    entry_fee            = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    latitude             = models.FloatField(default=0.0)
    longitude            = models.FloatField(default=0.0)
    category             = models.CharField(max_length=50, default='sightseeing')
    # category choices: beach | fort | heritage | temple | nature | adventure | market | town | garden | experience | landmark

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.destination.name})"


# ─── Hotel ─────────────────────────────────────────────────────────────────────

class Hotel(models.Model):
    CATEGORY_CHOICES = [
        ('budget',  'Budget'),
        ('mid',     'Mid-Range'),
        ('luxury',  'Luxury'),
    ]

    destination      = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='hotels')
    name             = models.CharField(max_length=200)
    category         = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='mid')
    price_per_night  = models.DecimalField(max_digits=10, decimal_places=2)
    rating           = models.FloatField(default=4.0)
    amenities        = models.TextField(blank=True)
    address          = models.TextField(blank=True)
    latitude         = models.FloatField(default=0.0)
    longitude        = models.FloatField(default=0.0)
    image_url        = models.URLField(max_length=500,blank=True,null=True)
    available_rooms  = models.IntegerField(default=10)

    class Meta:
        ordering = ['price_per_night']

    def __str__(self):
        return f"{self.name} [{self.category}] – {self.destination.name}"


# ─── Restaurant ────────────────────────────────────────────────────────────────

class Restaurant(models.Model):
    CUISINE_CHOICES = [
        ('north_indian',  'North Indian'),
        ('south_indian',  'South Indian'),
        ('chinese',       'Chinese'),
        ('continental',   'Continental'),
        ('multi_cuisine', 'Multi Cuisine'),
        ('street_food',   'Street Food'),
    ]

    destination         = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='restaurants')
    name                = models.CharField(max_length=200)
    cuisine             = models.CharField(max_length=50, choices=CUISINE_CHOICES, default='multi_cuisine')
    avg_cost_per_person = models.DecimalField(max_digits=8, decimal_places=2)
    rating              = models.FloatField(default=4.0)
    address             = models.TextField(blank=True)
    latitude            = models.FloatField(default=0.0)
    longitude           = models.FloatField(default=0.0)
    is_veg              = models.BooleanField(default=False)
    timing              = models.CharField(max_length=100, blank=True, default='09:00 AM - 11:00 PM')

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.destination.name})"


# ─── Transport ─────────────────────────────────────────────────────────────────

class Transport(models.Model):
    TYPE_CHOICES = [
        ('bus',    'Bus'),
        ('train',  'Train'),
        ('flight', 'Flight'),
    ]

    # Optional FK links — useful for admin filtering
    origin_dest      = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='departures', null=True, blank=True)
    destination_dest = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='arrivals',   null=True, blank=True)

    # Plain text cities (always populated)
    origin_city       = models.CharField(max_length=100)
    destination_city  = models.CharField(max_length=100)

    transport_type    = models.CharField(max_length=20, choices=TYPE_CHOICES)
    operator          = models.CharField(max_length=200)
    departure_time    = models.CharField(max_length=50)
    duration_hours    = models.FloatField()
    price             = models.DecimalField(max_digits=10, decimal_places=2)
    available_seats   = models.IntegerField(default=50)

    class Meta:
        ordering = ['transport_type', 'price']

    def __str__(self):
        return f"{self.transport_type.upper()}: {self.origin_city} → {self.destination_city} (₹{self.price})"


# ─── TripPlan ──────────────────────────────────────────────────────────────────

class TripPlan(models.Model):
    BUDGET_CHOICES = [
        ('budget',  'Budget'),
        ('mid',     'Mid-Range'),
        ('luxury',  'Luxury'),
    ]

    user                  = models.ForeignKey(User, on_delete=models.CASCADE, related_name='trip_plans')
    destination           = models.ForeignKey(Destination, on_delete=models.CASCADE)
    num_days              = models.IntegerField()
    start_date            = models.DateField()
    num_travelers         = models.IntegerField(default=1)
    budget_preference     = models.CharField(max_length=20, choices=BUDGET_CHOICES, default='mid')
    total_estimated_cost  = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    itinerary             = models.JSONField(default=dict)   # stores the full day-wise plan
    created_at            = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username}'s trip to {self.destination.name} ({self.num_days}d)"


# ─── Booking ───────────────────────────────────────────────────────────────────

class Booking(models.Model):
    STATUS_CHOICES = [
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('pending',   'Pending'),
    ]
    TYPE_CHOICES = [
        ('hotel',     'Hotel'),
        ('transport', 'Transport'),
    ]

    user          = models.ForeignKey(User,      on_delete=models.CASCADE,  related_name='bookings')
    trip_plan     = models.ForeignKey(TripPlan,  on_delete=models.SET_NULL, null=True, blank=True)
    booking_type  = models.CharField(max_length=20, choices=TYPE_CHOICES)

    # Hotel booking fields
    hotel         = models.ForeignKey(Hotel,     on_delete=models.SET_NULL, null=True, blank=True)
    check_in_date = models.DateField(null=True, blank=True)
    check_out_date= models.DateField(null=True, blank=True)

    # Transport booking fields
    transport     = models.ForeignKey(Transport, on_delete=models.SET_NULL, null=True, blank=True)
    travel_date   = models.DateField(null=True, blank=True)

    # Common fields
    num_guests    = models.IntegerField(default=1)
    total_amount  = models.DecimalField(max_digits=12, decimal_places=2)
    status        = models.CharField(max_length=20, choices=STATUS_CHOICES, default='confirmed')
    booking_ref   = models.CharField(max_length=20, unique=True, blank=True)
    created_at    = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.booking_ref}] {self.booking_type} – {self.user.username}"

    def save(self, *args, **kwargs):
        # Auto-generate booking reference like STP1234567
        if not self.booking_ref:
            self.booking_ref = 'STP' + ''.join(random.choices(string.digits, k=7))
        super().save(*args, **kwargs)

from django.db import models
from django.contrib.auth.models import User


class Trip(models.Model):
    STATUS_CHOICES = [
        ("Planning", "Planning"),
        ("Upcoming", "Upcoming"),
        ("Completed", "Completed"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="trips"
    )

    place = models.CharField(max_length=200)
    country = models.CharField(max_length=100, blank=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    budget = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )
    notes = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="Planning"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.place} - {self.user.username}"


class SavedHotel(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="saved_hotels"
    )

    destination = models.CharField(max_length=200)
    hotel_name = models.CharField(max_length=255)
    hotel_type = models.CharField(max_length=100, blank=True)
    address = models.TextField(blank=True)

    check_in = models.DateField(null=True, blank=True)
    check_out = models.DateField(null=True, blank=True)

    budget = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )

    guests = models.PositiveIntegerField(default=2)
    rooms = models.PositiveIntegerField(default=1)

    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    website = models.URLField(max_length=500, blank=True)
    phone = models.CharField(max_length=50, blank=True)

    image = models.URLField(max_length=1000, blank=True)
    osm_id = models.CharField(max_length=100, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.hotel_name} - {self.user.username}"

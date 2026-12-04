from django.contrib import admin

from .models import Booking, Tour

@admin.register(Tour)
class TourAdmin(admin.ModelAdmin):
    list_display = ('title', 'duration', 'g_force', 'price', 'is_active', 'created_at')
    list_filter = ('is_active',)
    search_fields = ('title', 'short_description')
    prepopulated_fields = {'slug': ('title',)}

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('callsign', 'user', 'tour', 'seats', 'created_at')
    list_filter = ('tour',)
    search_fields = ('callsign', 'user__username')
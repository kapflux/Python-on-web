from django.urls import path

from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('tours/', views.TourListView.as_view(), name='tour_list'),
    path('tours/<slug:slug>/', views.TourDetailView.as_view(), name='tour_detail'),
    path('booking/<slug:slug>/', views.create_booking, name='booking'),
    path('register/', views.register, name='register'),
    path('profile/', views.profile, name='profile'),
]
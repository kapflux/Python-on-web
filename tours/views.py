from django.contrib import messages
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect, render
from django.views.generic import DetailView, ListView

from .forms import BookingForm, RegisterForm
from .models import Tour

def home(request):
    tours = Tour.objects.filter(is_active=True)[:3]
    return render(request, 'tours/home.html', {'tours': tours})

class TourListView(ListView):
    model = Tour
    template_name = 'tours/tour_list.html'
    context_object_name = 'tours'

    def get_queryset(self):
        return Tour.objects.filter(is_active=True)

class TourDetailView(DetailView):
    model = Tour
    template_name = 'tours/tour_detail.html'
    context_object_name = 'tour'

    def get_queryset(self):
        return Tour.objects.filter(is_active=True)

@login_required
def create_booking(request, slug):
    tour = get_object_or_404(Tour, slug=slug, is_active=True)

    if request.method == 'POST':
        form = BookingForm(request.POST)
        if form.is_valid():
            booking = form.save(commit=False)
            booking.user = request.user
            booking.tour = tour
            booking.save()
            messages.success(request, 'Заявка принята. Итоговая сумма: %s руб.' % booking.total_price)
            return redirect('profile')
    else:
        form = BookingForm()

    return render(request, 'tours/booking.html', {'tour': tour, 'form': form})

def register(request):
    if request.user.is_authenticated:
        return redirect('profile')

    if request.method == 'POST':
        form = RegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, 'Регистрация прошла успешно. Добро пожаловать на борт, %s.' % user.username)
            return redirect('home')
    else:
        form = RegisterForm()

    return render(request, 'tours/register.html', {'form': form})

@login_required
def profile(request):
    bookings = request.user.bookings.select_related('tour')
    return render(request, 'tours/profile.html', {'bookings': bookings})

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.urls import reverse

class Tour(models.Model):
    title = models.CharField('Название', max_length=120)
    slug = models.SlugField('Слаг', max_length=120, unique=True)
    short_description = models.CharField('Краткое описание', max_length=255)
    description = models.TextField('Описание')
    duration = models.CharField('Длительность', max_length=60)
    g_force = models.CharField('Перегрузка', max_length=30)
    price = models.PositiveIntegerField('Цена, руб.')
    is_active = models.BooleanField('Активен', default=True)
    created_at = models.DateTimeField('Создан', auto_now_add=True)

    class Meta:
        ordering = ['price']
        verbose_name = 'Тур'
        verbose_name_plural = 'Туры'

    def str(self):
        return self.title

    def get_absolute_url(self):
        return reverse('tour_detail', kwargs={'slug': self.slug})

class Booking(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='bookings',
        verbose_name='Пользователь',
    )
    tour = models.ForeignKey(
        Tour,
        on_delete=models.CASCADE,
        related_name='bookings',
        verbose_name='Тур',
    )
    callsign = models.CharField('Позывной', max_length=40)
    seats = models.PositiveSmallIntegerField(
        'Пассажиры',
        default=1,
        validators=[MinValueValidator(1), MaxValueValidator(6)],
    )
    comment = models.TextField('Комментарий', blank=True)
    created_at = models.DateTimeField('Создана', auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Заявка'
        verbose_name_plural = 'Заявки'

    def str(self):
        return f'{self.callsign} — {self.tour.title}'

    @property
    def total_price(self):
        return self.tour.price * self.seats
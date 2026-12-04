from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User

from .models import Booking

class RegisterForm(UserCreationForm):
    email = forms.EmailField(label='Электронная почта', required=True)

    class Meta:
        model = User
        fields = ('username', 'email')
        labels = {'username': 'Логин'}

    def clean_username(self):
        username = self.cleaned_data['username'].strip()
        if User.objects.filter(username__iexact=username).exists():
            raise forms.ValidationError('Такое имя пользователя уже занято.')
        return username

    def clean_email(self):
        email = self.cleaned_data['email'].strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError('Пользователь с такой почтой уже зарегистрирован.')
        return email

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data['email']
        if commit:
            user.save()
        return user

class BookingForm(forms.ModelForm):
    class Meta:
        model = Booking
        fields = ('callsign', 'seats', 'comment')
        widgets = {
            'seats': forms.NumberInput(attrs={'min': 1, 'max': 6}),
            'comment': forms.Textarea(attrs={'rows': 3}),
        }

    def clean_callsign(self):
        callsign = self.cleaned_data['callsign'].strip()
        if len(callsign) < 2:
            raise forms.ValidationError('Позывной слишком короткий.')
        return callsign
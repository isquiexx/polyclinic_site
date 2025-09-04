import re

from django.shortcuts import render, redirect, get_object_or_404
from .models import Schedule, News, Appointment
import datetime
from django.core.mail import send_mail
from django.conf import settings
from django.db.models import Q
from django.http import JsonResponse


def get_year():
    return datetime.datetime.now().year

def home(request):
    news = News.objects.order_by('-created_at')[:6]
    return render(request, 'main/home.html', {'news': news, 'year': get_year()})

def doctors_schedule(request):
    schedules = Schedule.objects.select_related('doctor').all()
    return render(request, 'main/schedule.html', {'schedules': schedules, 'year': get_year()})

def news_list(request):
    news = News.objects.order_by('-created_at')
    return render(request, 'main/news.html', {'news': news, 'year': get_year()})

def news_detail(request, news_id):
    news_item = get_object_or_404(News, id=news_id)
    return render(request, 'main/news_detail.html', {'news_item': news_item, 'year': get_year()})

def contacts(request):
    return render(request, 'main/contacts.html', {'year': get_year()})

def appointment(request):
    from .models import Schedule, Appointment
    cabinets = Schedule.objects.values('cabinet_number', 'cabinet_name').distinct()
    message = ''
    error = ''
    today = datetime.date.today()
    max_date = today + datetime.timedelta(days=62)
    form_data = {
        'child_name': '',
        'child_age': '',
        'age_unit': 'years',
        'parent_name': '',
        'email': '',
        'phone': '',
        'cabinet': '',
        'date': '',
        'time': '',
    }
    if request.method == 'POST':
        child_name = request.POST.get('child_name', '').strip()
        child_age = request.POST.get('child_age', '').strip()
        age_unit = request.POST.get('age_unit', 'years')
        parent_name = request.POST.get('parent_name', '').strip()
        email = request.POST.get('email', '').strip()
        phone = request.POST.get('phone', '').strip()
        cabinet = request.POST.get('cabinet', '').strip()
        date_str = request.POST.get('date', '').strip()
        time_str = request.POST.get('time', '').strip()
        form_data = {
            'child_name': child_name,
            'child_age': child_age,
            'age_unit': age_unit,
            'parent_name': parent_name,
            'email': email,
            'phone': phone,
            'cabinet': cabinet,
            'date': date_str,
            'time': time_str,
        }
        if not (child_name and child_age and parent_name and email and phone and cabinet and date_str and time_str):
            error = 'Пожалуйста, заполните все поля.'
        elif not re.fullmatch(r'^[А-ЯЁ][а-яёА-ЯЁ\s-]+$', child_name):
            error = 'ФИО ребёнка должно содержать только русские буквы и начинаться с заглавной.'
        elif not re.fullmatch(r'^[А-ЯЁ][а-яёА-ЯЁ\s-]+$', parent_name):
            error = 'Имя родителя должно содержать только русские буквы и начинаться с заглавной.'
        elif not re.fullmatch(r'^\+\d \(\d{3}\) - \d{3} - \d{2} - \d{2}$', phone):
            error = 'Телефон должен быть в формате +x (xxx) - xxx - xx -xx'
        elif not re.fullmatch(r'^[\w\.-]+@[\w\.-]+\.\w+$', email):
            error = 'Некорректный email.'
        else:
            try:
                child_age_int = int(child_age)
                if age_unit == 'years':
                    if not (1 <= child_age_int <= 18):
                        error = 'Возраст ребёнка должен быть от 1 до 18 лет.'
                else:
                    if not (1 <= child_age_int <= 12):
                        error = 'Возраст ребёнка в месяцах должен быть от 1 до 12.'
            except ValueError:
                error = 'Возраст ребёнка должен быть числом.'
        if not error:
            try:
                d = datetime.datetime.strptime(date_str, '%Y-%m-%d').date()
                if not (today <= d <= max_date):
                    error = 'Дата записи должна быть в пределах 2 месяцев от текущей даты.'
            except Exception:
                error = 'Некорректная дата.'
        if not error:
            try:
                t = datetime.datetime.strptime(time_str, '%H:%M').time()
                if not (datetime.time(8,0) <= t <= datetime.time(17,0)):
                    error = 'Время записи только с 8:00 до 17:00.'
            except Exception:
                error = 'Некорректное время.'
        if not error:
            try:
                appointment_date = datetime.datetime.strptime(date_str, '%Y-%m-%d').date()
                appointment_time = datetime.datetime.strptime(time_str, '%H:%M').time()
                exists = Appointment.objects.filter(cabinet=cabinet, date=appointment_date, time=appointment_time).exists()
                if exists:
                    error = 'На выбранное время в этом кабинете уже есть запись.'
            except Exception:
                error = 'Ошибка проверки доступности времени.'
        if not error:
            Appointment.objects.create(
                child_name=child_name,
                child_age=f"{child_age} { 'мес.' if age_unit == 'months' else 'лет' }",
                parent_name=parent_name,
                email=email,
                phone=phone,
                cabinet=cabinet,
                date=appointment_date,
                time=appointment_time,
            )
            message = f'Ваша заявка успешно отправлена! Вы записаны в {cabinet} на {date_str}, {time_str}.'
            try:
                send_mail(
                    'Запись на приём',
                    f'Здравствуйте, {parent_name}!\n\nВы записаны в {cabinet} на {date_str}, {time_str}.\n\nСпасибо за обращение!',
                    settings.DEFAULT_FROM_EMAIL,
                    [email],
                    fail_silently=False,
                )
            except Exception as e:
                print('Ошибка отправки email:', e)
            error = ''
            form_data = {
                'child_name': '',
                'child_age': '',
                'age_unit': 'years',
                'parent_name': '',
                'email': '',
                'phone': '',
                'cabinet': '',
                'date': '',
                'time': '',
            }
    else:
        error = ''
        message = ''
        form_data = {
            'child_name': '',
            'child_age': '',
            'age_unit': 'years',
            'parent_name': '',
            'email': '',
            'phone': '',
            'cabinet': '',
            'date': '',
            'time': '',
        }
    return render(request, 'main/appointment.html', {
        'cabinets': cabinets,
        'message': message,
        'error': error,
        'year': get_year(),
        'today': today,
        'max_date': max_date,
        'form_data': form_data,
    })

def about(request):
    return render(request, 'main/about.html', {'year': get_year()})

def site_search(request):
    query = request.GET.get('q', '').strip()
    results = []
    total_found = 0
    if query:
        news_qs = News.objects.filter(Q(title__icontains=query) | Q(content__icontains=query)).distinct()
        for n in news_qs:
            results.append({
                'type': 'news',
                'title': n.title,
                'url': f'/news/{n.id}/',
                'snippet': n.content[:200],
            })
        total_found += news_qs.count()
        schedule_qs = Schedule.objects.filter(Q(cabinet_name__icontains=query) | Q(doctor__icontains=query)).distinct()
        for s in schedule_qs:
            results.append({
                'type': 'schedule',
                'title': f'Кабинет: {s.cabinet_name} — {s.doctor}',
                'url': '/about/schedule/',
                'snippet': f'Время приёма: {s.time}',
            })
        total_found += schedule_qs.count()
        static_sections = [
            {'keywords': ['расписание', 'график', 'врачей', 'врач'], 'title': 'Расписание врачей', 'url': '/about/schedule/', 'snippet': 'График работы врачей, кабинеты и время приёма.'},
            {'keywords': ['запись', 'приём', 'appointment'], 'title': 'Запись на приём', 'url': '/appointment/', 'snippet': 'Онлайн-запись на приём к врачу.'},
            {'keywords': ['контакты', 'адрес', 'телефон'], 'title': 'Контакты', 'url': '/contacts/', 'snippet': 'Адрес, телефон и контактная информация.'},
            {'keywords': ['о нас', 'информация', 'история'], 'title': 'О нас', 'url': '/about/', 'snippet': 'Информация о поликлинике.'},
        ]
        for section in static_sections:
            if any(kw.lower() in query.lower() or query.lower() in kw.lower() for kw in section['keywords']):
                results.append({
                    'type': 'static',
                    'title': section['title'],
                    'url': section['url'],
                    'snippet': section['snippet'],
                })
                total_found += 1
    return render(request, 'main/search_results.html', {
        'query': query,
        'results': results,
        'total_found': total_found,
        'year': get_year(),
    })

def search_suggestions(request):
    query = request.GET.get('q', '').strip()
    suggestions = []
    if query:
        news_qs = News.objects.filter(Q(title__icontains=query) | Q(content__icontains=query)).distinct()[:5]
        for n in news_qs:
            suggestions.append({
                'type': 'news',
                'title': n.title,
                'url': f'/news/{n.id}/',
            })
        schedule_qs = Schedule.objects.filter(Q(cabinet_name__icontains=query) | Q(doctor__icontains=query)).distinct()[:5]
        for s in schedule_qs:
            suggestions.append({
                'type': 'schedule',
                'title': f'Кабинет: {s.cabinet_name} — {s.doctor}',
                'url': '/about/schedule/',
            })
        static_sections = [
            {'keywords': ['расписание', 'график', 'врачей', 'врач'], 'title': 'Расписание врачей', 'url': '/about/schedule/'},
            {'keywords': ['запись', 'приём', 'appointment'], 'title': 'Запись на приём', 'url': '/appointment/'},
            {'keywords': ['контакты', 'адрес', 'телефон'], 'title': 'Контакты', 'url': '/contacts/'},
            {'keywords': ['о нас', 'информация', 'история'], 'title': 'О нас', 'url': '/about/'},
        ]
        for section in static_sections:
            if any(kw.lower() in query.lower() or query.lower() in kw.lower() for kw in section['keywords']):
                suggestions.append({
                    'type': 'static',
                    'title': section['title'],
                    'url': section['url'],
                })
        seen = set()
        unique_suggestions = []
        for s in suggestions:
            key = (s['type'], s['title'], s['url'])
            if key not in seen:
                unique_suggestions.append(s)
                seen.add(key)
            if len(unique_suggestions) >= 5:
                break
        suggestions = unique_suggestions
    return JsonResponse({'suggestions': suggestions})

def documents(request):
    return render(request, 'main/ustavnye-dokumenty.html', {'year': get_year()})

def grafik_priema(request):
    return render(request, 'main/grafik-priema-grazhdan-rukovoditelyami.html', {'year': get_year()})

def dostupnost(request):
    return render(request, 'main/dostupnost-i-kachestvo.html', {'year': get_year()})

def adresa_podrazdeleniy(request):
    return render(request, 'main/adresa-podrazdeleniy.html', {'year': get_year()})

def rekvizity(request):
    return render(request, 'main/rekvizity.html', {'year': get_year()})

def organizatsii(request):
    return render(request, 'main/strakhovye-organizatsii.html', {'year': get_year()})

def vyshestoyashchie(request):
    return render(request, 'main/vyshestoyashchie-i-kontroliruyushchie-organy.html', {'year': get_year()})

def vopros_otvet(request):
    from .models import Question
    from django.core.mail import send_mail
    from django.conf import settings
    from django.contrib.auth import get_user_model
    import re
    
    message = ''
    error = ''
    
    if request.method == 'POST':
        name = request.POST.get('name', '').strip()
        email = request.POST.get('email', '').strip()
        question_text = request.POST.get('question', '').strip()

        if not (name and email and question_text):
            error = 'Пожалуйста, заполните все поля.'
        elif not re.fullmatch(r'^[А-ЯЁ][а-яёА-ЯЁ\s-]+$', name):
            error = 'Имя должно содержать только русские буквы и начинаться с заглавной.'
        elif not re.fullmatch(r'^[\w\.-]+@[\w\.-]+\.\w+$', email):
            error = 'Некорректный email.'
        elif len(question_text) < 10:
            error = 'Вопрос должен содержать минимум 10 символов.'
        else:
            try:
                question = Question.objects.create(
                    name=name,
                    email=email,
                    question_text=question_text,
                    status='pending'
                )

                try:
                    admin_emails = [user.email for user in get_user_model().objects.filter(is_staff=True) if user.email]
                    if admin_emails:
                        send_mail(
                            subject='Новый вопрос на сайте',
                            message=f'''Поступил новый вопрос на сайте:

Имя: {name}
Email: {email}
Вопрос: {question_text}

Для ответа перейдите в админ-панель.''',
                            from_email=settings.DEFAULT_FROM_EMAIL,
                            recipient_list=admin_emails,
                            fail_silently=True,
                        )
                except Exception as e:
                    print(f"Ошибка отправки уведомления администратору: {e}")
                
                message = 'Ваш вопрос успешно отправлен! Мы ответим на него в ближайшее время.'
                
            except Exception as e:
                error = 'Произошла ошибка при отправке вопроса. Попробуйте позже.'
                print(f"Ошибка создания вопроса: {e}")

    published_qa = Question.objects.filter(status='answered').order_by('-answered_at')
    
    return render(request, 'main/vopros-otvet.html', {
        'message': message,
        'error': error,
        'published_qa': published_qa,
        'year': get_year()
    })


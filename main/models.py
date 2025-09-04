from django.db import models

class Schedule(models.Model):
    cabinet_number = models.CharField(max_length=20, verbose_name='Номер кабинета', default='Не указан')
    cabinet_name = models.CharField(max_length=100, verbose_name='Название кабинета', default='Не указан')
    doctor = models.CharField(max_length=100, verbose_name='Имя врача')
    time = models.CharField(max_length=50, verbose_name='Время приёма', default='08:00-17:00')

    class Meta:
        verbose_name = 'Расписание'
        verbose_name_plural = 'Расписание'

    def __str__(self):
        return f"{self.cabinet_number} — {self.cabinet_name} — {self.doctor} — {self.time}"

class News(models.Model):
    title = models.CharField(max_length=200, verbose_name='Заголовок')
    content = models.TextField(verbose_name='Содержание', null=True, blank=True)
    created_at = models.DateField(auto_now_add=False, verbose_name='Дата публикации')
    image = models.ImageField(upload_to='news/', blank=True, null=True, verbose_name='Изображение')

    class Meta:
        verbose_name = 'Новость'
        verbose_name_plural = 'Новости'

    def __str__(self):
        return self.title

class Appointment(models.Model):
    child_name = models.CharField(max_length=100, verbose_name='ФИО ребёнка')
    child_age = models.CharField(max_length=20, verbose_name='Возраст ребёнка')
    parent_name = models.CharField(max_length=100, verbose_name='Имя родителя')
    phone = models.CharField(max_length=20, verbose_name='Телефон')
    email = models.EmailField(verbose_name='Email родителя', default="<EMAIL>")
    cabinet = models.CharField(max_length=100, verbose_name='Кабинет')
    date = models.DateField(verbose_name='Дата')
    time = models.TimeField(verbose_name='Время')
    status = models.CharField(max_length=30, choices=[('new', 'Новая'), ('confirmed', 'Подтверждена'), ('cancelled', 'Отменена')], default='new', verbose_name='Статус')
    comment = models.TextField(blank=True, verbose_name='Комментарий администратора')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Обновлено')

    class Meta:
        unique_together = ('cabinet', 'date', 'time')
        verbose_name = 'Запись на приём'
        verbose_name_plural = 'Записи на приём'
        ordering = ['-date', '-time']

    def __str__(self):
        return f"{self.child_name} ({self.date} {self.time}) — {self.cabinet}"

class NewsImage(models.Model):
    news = models.ForeignKey(News, on_delete=models.CASCADE, related_name='images', verbose_name='Новость')
    image = models.ImageField(upload_to='news/gallery/', verbose_name='Изображение')
    alt = models.CharField(max_length=255, blank=True, verbose_name='Описание (alt)')

    class Meta:
        verbose_name = 'Изображение новости'
        verbose_name_plural = 'Изображение новости'

    def __str__(self):
        return f"Изображение для: {self.news.title}"

class Question(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Ожидает ответа'),
        ('answered', 'Отвечен'),
        ('published', 'Опубликован'),
        ('rejected', 'Отклонен'),
    ]
    
    name = models.CharField(max_length=100, verbose_name='Имя')
    email = models.EmailField(verbose_name='Email')
    question_text = models.TextField(verbose_name='Вопрос')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name='Статус')
    answer_text = models.TextField(blank=True, null=True, verbose_name='Ответ')
    answered_by = models.CharField(max_length=100, blank=True, null=True, verbose_name='Отвечал')
    answered_at = models.DateTimeField(blank=True, null=True, verbose_name='Дата ответа')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')
    
    class Meta:
        verbose_name = 'Вопрос'
        verbose_name_plural = 'Вопросы'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Вопрос от {self.name} ({self.created_at.strftime('%d.%m.%Y')})" 
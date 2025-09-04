from django.contrib import admin
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from .models import Schedule, News, NewsImage, Appointment, Question

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    search_fields = ['child_name', 'parent_name', 'email', 'phone']

@admin.register(Schedule)
class ScheduleAdmin(admin.ModelAdmin):
    search_fields = ['doctor', 'cabinet_number', 'cabinet_name']

class NewsImageInline(admin.TabularInline):
    model = NewsImage
    extra = 1

@admin.register(News)
class NewsAdmin(admin.ModelAdmin):
    search_fields = ['title', 'content']
    list_filter = ['created_at']
    inlines = [NewsImageInline]

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['get_question_preview', 'name', 'email', 'status', 'created_at', 'answered_at']
    list_filter = ['status', 'created_at']
    search_fields = ['name', 'email', 'question_text']
    readonly_fields = ['created_at', 'updated_at']
    fieldsets = (
        ('Информация о вопросе', {
            'fields': ('name', 'email', 'question_text', 'status')
        }),
        ('Ответ', {
            'fields': ('answer_text', 'answered_by')
        }),
        ('Даты', {
            'fields': ('created_at', 'updated_at', 'answered_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_question_preview(self, obj):
        """Возвращает сокращенный текст вопроса для отображения в списке"""
        if obj.question_text:
            return obj.question_text[:60] + '...' if len(obj.question_text) > 60 else obj.question_text
        return 'Без текста'
    
    get_question_preview.short_description = 'Вопрос'
    get_question_preview.admin_order_field = 'question_text'
    
    def save_model(self, request, obj, form, change):
        if change and 'answer_text' in form.changed_data and obj.answer_text:
            obj.answered_at = timezone.now()
            obj.answered_by = request.user.get_full_name() or request.user.username
            obj.status = 'answered'

            if obj.email:
                try:
                    send_mail(
                        subject='Ответ на ваш вопрос',
                        message=f'''Здравствуйте, {obj.name}!

На ваш вопрос был дан ответ:

Вопрос: {obj.question_text}

Ответ: {obj.answer_text}

С уважением,
Администрация детской поликлиники''',
                        from_email=settings.DEFAULT_FROM_EMAIL,
                        recipient_list=[obj.email],
                        fail_silently=True,
                    )
                except Exception as e:
                    print(f"Ошибка отправки email: {e}")
        
        super().save_model(request, obj, form, change)
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related()
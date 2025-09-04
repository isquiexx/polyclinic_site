from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('about/schedule/', views.doctors_schedule, name='schedule'),
    path('news/', views.news_list, name='news'),
    path('news/<int:news_id>/', views.news_detail, name='news_detail'),
    path('contacts/', views.contacts, name='contacts'),
    path('appointment/', views.appointment, name='appointment'),
    path('about/', views.about, name='about'),
    path('search/', views.site_search, name='site_search'),
    path('search_suggestions/', views.search_suggestions, name='search_suggestions'),
    path('about/ustavnye-dokumenty/', views.documents, name='documents'),
    path('about/grafik-priema-grazhdan-rukovoditelyami', views.grafik_priema, name='grafik_priema'),
    path('about/dostupnost-i-kachestvo.html', views.dostupnost, name='dostupnost'),
    path('contacts/adresa-podrazdeleniy/', views.adresa_podrazdeleniy, name='adresa_podrazdeleniy'),
    path('contacts/rekvizity/', views.rekvizity, name='rekvizity'),
    path('contacts/strakhovye-organizatsii', views.organizatsii, name='organizatsii'),
    path('contacts/vyshestoyashchie-i-kontroliruyushchie-organy', views.vyshestoyashchie, name='vyshestoyashchie'),
    path('contacts/vopros-otvet/', views.vopros_otvet, name='vopros_otvet'),
] 
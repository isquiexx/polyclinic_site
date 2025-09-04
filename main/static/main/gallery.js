document.addEventListener('DOMContentLoaded', function() {
    const slider = document.getElementById('news-gallery-slider');
    if (!slider) return;
    const slides = slider.querySelectorAll('.news-gallery-slide');
    const prevBtn = document.getElementById('gallery-prev');
    const nextBtn = document.getElementById('gallery-next');
    let current = 0;
    function showSlide(idx) {
        if (slides.length === 0) return;
        if (idx < 0) idx = slides.length - 1;
        if (idx >= slides.length) idx = 0;
        slider.style.transform = `translateX(-${idx * 100}%)`;
        current = idx;
    }
    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', function() {
            showSlide(current - 1);
        });
        nextBtn.addEventListener('click', function() {
            showSlide(current + 1);
        });
    }
    showSlide(0);
}); 
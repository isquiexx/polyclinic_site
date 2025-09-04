document.addEventListener('DOMContentLoaded', function() {
    const slides = Array.from(document.querySelectorAll('.slider-slide'));
    let current = 0;
    let timer = null;
    const prev = document.getElementById('slider-prev');
    const next = document.getElementById('slider-next');
    let isAnimating = false;
    
    
    const isMobile = window.innerWidth <= 1200;

    function showSlide(idx) {
        if (isAnimating || idx === current) return;
        isAnimating = true;
        const prevSlide = slides[current];
        const nextSlide = slides[idx];
        
        if (isMobile) {
            
            prevSlide.style.display = 'none';
            nextSlide.style.display = 'flex';
            prevSlide.classList.remove('active');
            nextSlide.classList.add('active');
            current = idx;
            isAnimating = false;
        } else {
            
            prevSlide.style.transition = 'opacity 0.4s, transform 0.4s';
            prevSlide.style.opacity = 0;
            prevSlide.style.transform = 'scale(0.8)';
            
            nextSlide.style.transition = 'opacity 0.4s, transform 0.4s';
            nextSlide.style.opacity = 1;
            nextSlide.style.transform = 'scale(1)';
            nextSlide.style.display = 'flex';
            
            setTimeout(() => {
                prevSlide.classList.remove('active');
                nextSlide.classList.add('active');
                prevSlide.style.display = 'none';
                current = idx;
                isAnimating = false;
            }, 400);
        }
    }
    
    function nextSlideFn() {
        let idx = (current + 1) % slides.length;
        showSlide(idx);
    }
    
    function prevSlideFn() {
        let idx = (current - 1 + slides.length) % slides.length;
        showSlide(idx);
    }
    
    function startAuto() {
        timer = setInterval(nextSlideFn, 4000);
    }
    
    function stopAuto() {
        clearInterval(timer);
    }
    
    next.addEventListener('click', () => { stopAuto(); nextSlideFn(); startAuto(); });
    prev.addEventListener('click', () => { stopAuto(); prevSlideFn(); startAuto(); });
    
    
    slides.forEach((slide, i) => {
        if (isMobile) {
            
            if (i === current) {
                slide.style.display = 'flex';
                slide.classList.add('active');
            } else {
                slide.style.display = 'none';
                slide.classList.remove('active');
            }
        } else {
            
            slide.style.transition = 'opacity 0.4s, transform 0.4s';
            if (i === current) {
                slide.style.opacity = 1;
                slide.style.transform = 'scale(1)';
                slide.style.display = 'flex';
                slide.classList.add('active');
            } else {
                slide.style.opacity = 0;
                slide.style.transform = 'scale(0.8)';
                slide.style.display = 'none';
                slide.classList.remove('active');
            }
        }
    });
    
    startAuto();
    
    
    window.addEventListener('resize', function() {
        const newIsMobile = window.innerWidth <= 1200;
        if (newIsMobile !== isMobile) {
            
            location.reload();
        }
    });
});

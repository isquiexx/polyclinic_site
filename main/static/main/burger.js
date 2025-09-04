document.addEventListener('DOMContentLoaded', function() {
    const burger = document.getElementById('burger-btn');
    const nav = document.getElementById('main-nav');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileClose = document.getElementById('mobile-menu-close');
    const mobileSearchInput = document.getElementById('mobile-search-input');
    
    
    function initializeMenuState() {
        if (window.innerWidth > 1200) {
            
            burger.classList.remove('open');
            nav.classList.remove('open');
            mobileMenu.classList.remove('active');
            document.body.classList.remove('mobile-menu-open');
            document.body.style.overflow = '';
            
            
            const dropdowns = document.querySelectorAll('.nav-item.dropdown');
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('open');
                const arrow = dropdown.querySelector('.dropdown-arrow');
                if (arrow) arrow.style.transform = 'rotate(0deg)';
            });
        }
    }
    
    
    initializeMenuState();
    
    
    document.addEventListener('touchmove', function(e) {
        if (document.body.classList.contains('mobile-menu-open')) {
            e.preventDefault();
        }
    }, { passive: false });
    
    
    document.addEventListener('wheel', function(e) {
        if (document.body.classList.contains('mobile-menu-open')) {
            e.preventDefault();
        }
    }, { passive: false });
    
    
    burger.addEventListener('click', function() {
        burger.classList.toggle('open');
        mobileMenu.classList.toggle('active');
        
        if (mobileMenu.classList.contains('active')) {
            document.body.classList.add('mobile-menu-open');
            document.body.style.overflow = 'hidden';
        } else {
            document.body.classList.remove('mobile-menu-open');
            document.body.style.overflow = '';
        }
    });
    
    
    if (mobileClose) {
        mobileClose.addEventListener('click', function() {
            burger.classList.remove('open');
            mobileMenu.classList.remove('active');
            document.body.classList.remove('mobile-menu-open');
            document.body.style.overflow = '';
        });
    }
    
    
    if (mobileMenu) {
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', (e) => {
                if (window.innerWidth <= 1200) {
                    
                    const parentDropdown = link.closest('li');
                    const hasDropdown = parentDropdown.querySelector('ul');
                    
                    
                    if (!hasDropdown) {
                        setTimeout(() => {
                            burger.classList.remove('open');
                            mobileMenu.classList.remove('active');
                            document.body.classList.remove('mobile-menu-open');
                            document.body.style.overflow = '';
                        }, 100);
                    }
                }
            });
        });
    }
    
    
    if (mobileMenu) {
        mobileMenu.addEventListener('click', function(e) {
            if (e.target === mobileMenu) {
                burger.classList.remove('open');
                mobileMenu.classList.remove('active');
                document.body.classList.remove('mobile-menu-open');
                document.body.style.overflow = '';
            }
        });
    }
    
    
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', function(e) {
            if (window.innerWidth <= 1200) {
                e.preventDefault();
                e.stopPropagation();
                
                const targetId = this.getAttribute('data-target');
                const targetMenu = document.getElementById(targetId);
                const parentLi = this.closest('li');
                
                if (targetMenu && parentLi) {
                    
                    dropdownToggles.forEach(otherToggle => {
                        if (otherToggle !== this) {
                            otherToggle.classList.remove('active');
                            const otherTargetId = otherToggle.getAttribute('data-target');
                            const otherTargetMenu = document.getElementById(otherTargetId);
                            const otherParentLi = otherToggle.closest('li');
                            if (otherTargetMenu && otherParentLi) {
                                otherTargetMenu.style.display = 'none';
                                otherParentLi.classList.remove('open');
                            }
                        }
                    });
                    
                    
                    this.classList.toggle('active');
                    if (targetMenu.style.display === 'none' || !targetMenu.style.display) {
                        targetMenu.style.display = 'block';
                        parentLi.classList.add('open');
                    } else {
                        targetMenu.style.display = 'none';
                        parentLi.classList.remove('open');
                    }
                }
                return false;
            }
        });
    });
    
    
    const dropdownLinks = document.querySelectorAll('.top_menu ul a');
    dropdownLinks.forEach(dropdownLink => {
        dropdownLink.addEventListener('click', function(e) {
            if (window.innerWidth <= 1200) {
                                        setTimeout(() => {
                            burger.classList.remove('open');
                            mobileMenu.classList.remove('active');
                            document.body.classList.remove('mobile-menu-open');
                            document.body.style.overflow = '';
                            
                            dropdownToggles.forEach(toggle => {
                                toggle.classList.remove('active');
                                const targetId = toggle.getAttribute('data-target');
                                const targetMenu = document.getElementById(targetId);
                                const parentLi = toggle.closest('li');
                                if (targetMenu && parentLi) {
                                    targetMenu.style.display = 'none';
                                    parentLi.classList.remove('open');
                                }
                            });
                        }, 100);
            }
        });
    });
    
    
    const desktopDropdowns = document.querySelectorAll('.nav-item.dropdown');
    desktopDropdowns.forEach(dropdown => {
        const link = dropdown.querySelector('.nav-link');
        const menu = dropdown.querySelector('.dropdown-menu');
        
        if (link && menu) {
            link.addEventListener('click', function(e) {
                if (window.innerWidth <= 1200) {
                    e.preventDefault();
                    dropdown.classList.toggle('open');
                }
            });
            
            
            const dropdownLinks = dropdown.querySelectorAll('.dropdown-menu a');
            dropdownLinks.forEach(dropdownLink => {
                dropdownLink.addEventListener('click', function(e) {
                    if (window.innerWidth <= 1200) {
                        setTimeout(() => {
                            burger.classList.remove('open');
                            nav.classList.remove('open');
                            mobileMenu.classList.remove('active');
                            document.body.style.overflow = '';
                            desktopDropdowns.forEach(d => d.classList.remove('open'));
                        }, 100);
                    }
                });
            });
        }
    });
    
    
    if (mobileSearchInput) {
        mobileSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = this.value.trim();
                if (query) {
                    window.location.href = `/search/?q=${encodeURIComponent(query)}`;
                }
            }
        });
    }
    
    
    const mobileHeaderSearchInput = document.querySelector('.mobile-search-input');
    const mobileSearchClear = document.querySelector('.mobile-search-clear');
    
    if (mobileHeaderSearchInput && mobileSearchClear) {
        mobileSearchClear.addEventListener('click', function() {
            mobileHeaderSearchInput.value = '';
            mobileHeaderSearchInput.focus();
        });
        
        mobileHeaderSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = this.value.trim();
                if (query) {
                    window.location.href = `/search/?q=${encodeURIComponent(query)}`;
                }
            }
        });
    }
    
    
    window.addEventListener('resize', function() {
        if (window.innerWidth > 1200) {
            burger.classList.remove('open');
            nav.classList.remove('open');
            mobileMenu.classList.remove('active');
            document.body.classList.remove('mobile-menu-open');
            document.body.style.overflow = '';
            
            desktopDropdowns.forEach(dropdown => {
                dropdown.classList.remove('open');
            });
            mobileDropdowns.forEach(dropdown => {
                dropdown.classList.remove('open');
            });
        }
    });
});


function closeMobileMenu() {
    const burger = document.getElementById('burger-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (burger && mobileMenu) {
        burger.classList.remove('open');
        mobileMenu.classList.remove('active');
        document.body.classList.remove('mobile-menu-open');
        document.body.style.overflow = '';
    }
} 
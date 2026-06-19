// DOM Elements
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');
const adminBtn = document.getElementById('adminBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginModal = document.getElementById('loginModal');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const loginForm = document.getElementById('loginForm');
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');
const loginFeedback = document.getElementById('loginFeedback');
const adminDashboard = document.getElementById('adminDashboard');
const submissionsTableBody = document.getElementById('submissionsTableBody');

// Dynamic Service Selector
function selectService(serviceName) {
  const serviceSelect = document.getElementById('service');
  if (serviceSelect) {
    serviceSelect.value = serviceName;
  }
  const contactSection = document.getElementById('contacto');
  if (contactSection) {
    contactSection.scrollIntoView({ behavior: 'smooth' });
  }
}

// Check auth status on page load
document.addEventListener('DOMContentLoaded', () => {
  checkAuthStatus();
});

// Mobile Navigation Menu Toggle
navToggle.addEventListener('click', () => {
  navMenu.classList.toggle('active');
  const icon = navToggle.querySelector('i');
  if (navMenu.classList.contains('active')) {
    icon.className = 'fa-solid fa-xmark';
  } else {
    icon.className = 'fa-solid fa-bars';
  }
});

// Close Mobile Menu when clicking a link
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('active');
    navToggle.querySelector('i').className = 'fa-solid fa-bars';
    
    // Manage active state manually if needed
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

// Scroll Highlighting
window.addEventListener('scroll', () => {
  let current = '';
  const sections = document.querySelectorAll('section');
  const scrollPosition = window.pageYOffset + 120; // offset for navbar height

  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href').includes(current)) {
      link.classList.add('active');
    }
  });
});

// Modal Dialog Events
adminBtn.addEventListener('click', () => {
  // If already authenticated, scroll to dashboard
  if (!adminDashboard.classList.contains('hidden')) {
    adminDashboard.scrollIntoView({ behavior: 'smooth' });
  } else {
    loginModal.classList.add('active');
  }
});

modalCloseBtn.addEventListener('click', () => {
  loginModal.classList.remove('active');
  loginFeedback.className = 'form-feedback error';
  loginFeedback.style.display = 'none';
  loginForm.reset();
});

// Close modal when clicking backdrop
loginModal.addEventListener('click', (e) => {
  if (e.target === loginModal) {
    modalCloseBtn.click();
  }
});

// --- API ACTIONS ---

// Check Authentication Status
async function checkAuthStatus() {
  try {
    const res = await fetch('/api/auth/check');
    const data = await res.json();

    if (data.authenticated) {
      showDashboard(true);
    } else {
      showDashboard(false);
    }
  } catch (error) {
    console.error('Error al comprobar autenticación:', error);
    showDashboard(false);
  }
}

// Show/Hide Dashboard panel
function showDashboard(isAuthenticated) {
  if (isAuthenticated) {
    adminDashboard.classList.remove('hidden');
    adminBtn.innerHTML = '<i class="fa-solid fa-solar-panel"></i> Panel Admin';
    adminBtn.classList.add('btn-primary');
    adminBtn.classList.remove('btn-secondary');
    loadDashboardData();
  } else {
    adminDashboard.classList.add('hidden');
    adminBtn.innerHTML = '<i class="fa-solid fa-user-shield"></i> Admin';
    adminBtn.classList.remove('btn-primary');
    adminBtn.classList.add('btn-secondary');
  }
}

// Submit Login Form
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const username = loginForm.username.value;
  const password = loginForm.password.value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (res.ok && data.success) {
      loginModal.classList.remove('active');
      loginForm.reset();
      showDashboard(true);
      
      // Smooth scroll to dashboard
      setTimeout(() => {
        adminDashboard.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    } else {
      Swal.fire({
        ...swalTheme,
        icon: 'error',
        title: 'Acceso Denegado',
        text: data.error || 'Usuario o contraseña incorrectos',
        iconColor: '#f87171'
      });
    }
  } catch (error) {
    console.error('Error logging in:', error);
    Swal.fire({
      ...swalTheme,
      icon: 'error',
      title: 'Error',
      text: 'Ocurrió un error al conectar con el servidor',
      iconColor: '#f87171'
    });
  }
});

// Logout Event
logoutBtn.addEventListener('click', async () => {
  try {
    const res = await fetch('/api/auth/logout', { method: 'POST' });
    if (res.ok) {
      showDashboard(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  } catch (error) {
    console.error('Error during logout:', error);
  }
});

// SweetAlert2 shared theme config
const swalTheme = {
  background: '#0f1629',
  color: '#e2e8f0',
  confirmButtonColor: '#a855f7',
  confirmButtonText: 'Aceptar'
};

// Contact Form Submission
contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = {
    name: contactForm.name.value,
    email: contactForm.email.value,
    phone: contactForm.phone.value,
    service: contactForm.service.value,
    message: contactForm.message.value
  };

  // Show loading state on button
  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const originalBtnHTML = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    const data = await res.json();

    if (res.ok && data.success) {
      contactForm.reset();
      Swal.fire({
        ...swalTheme,
        icon: 'success',
        title: '¡Mensaje enviado!',
        text: 'Te contactaremos pronto.',
        iconColor: '#a855f7'
      });

      // If admin dashboard is currently open, refresh its data
      if (!adminDashboard.classList.contains('hidden')) {
        loadDashboardData();
      }
    } else {
      Swal.fire({
        ...swalTheme,
        icon: 'error',
        title: 'Error',
        text: data.error || 'No se pudo enviar el mensaje.',
        iconColor: '#f87171'
      });
    }
  } catch (error) {
    console.error('Error submitting form:', error);
    Swal.fire({
      ...swalTheme,
      icon: 'error',
      title: 'Error',
      text: 'No se pudo enviar el mensaje.',
      iconColor: '#f87171'
    });
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnHTML;
  }
});

// Load Dashboard submissions and statistics
async function loadDashboardData() {
  submissionsTableBody.innerHTML = `
    <tr>
      <td colspan="6" class="table-loading">
        <i class="fa-solid fa-spinner fa-spin"></i> Cargando solicitudes...
      </td>
    </tr>
  `;

  try {
    const res = await fetch('/api/submissions');
    if (!res.ok) {
      throw new Error('No autorizado o error de servidor');
    }
    
    const submissions = await res.json();
    renderDashboard(submissions);
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    submissionsTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="table-loading" style="color: #f87171;">
          <i class="fa-solid fa-triangle-exclamation"></i> Error al cargar datos. Inicie sesión nuevamente.
        </td>
      </tr>
    `;
    showDashboard(false);
  }
}

// Render submissions and stats in DOM
function renderDashboard(submissions) {
  // Update stats counts
  const total = submissions.length;
  let landingCount = 0;
  let ecommerceCount = 0;
  let customCount = 0;

  submissions.forEach(sub => {
    if (sub.service === 'Landing Page') landingCount++;
    else if (sub.service === 'E-Commerce Elite') ecommerceCount++;
    else if (sub.service === 'Desarrollo a Medida') customCount++;
  });

  document.getElementById('statTotalSubmissions').textContent = total;
  document.getElementById('statLandingCount').textContent = landingCount;
  document.getElementById('statEcommerceCount').textContent = ecommerceCount;
  document.getElementById('statCustomCount').textContent = customCount;

  // Clear table body
  submissionsTableBody.innerHTML = '';

  if (submissions.length === 0) {
    submissionsTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="table-loading">No se han recibido solicitudes de contacto aún.</td>
      </tr>
    `;
    return;
  }

  // Populate table rows
  submissions.forEach(sub => {
    const row = document.createElement('tr');
    
    // Format Date
    const dateObj = new Date(sub.date);
    const formattedDate = dateObj.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }) + ' ' + dateObj.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });

    // CSS Pill for service
    let pillClass = 'landing';
    if (sub.service === 'E-Commerce Elite') pillClass = 'ecommerce';
    else if (sub.service === 'Desarrollo a Medida') pillClass = 'custom';

    row.innerHTML = `
      <td>${formattedDate}</td>
      <td><strong>${escapeHTML(sub.name)}</strong></td>
      <td>
        <div class="lead-meta">
          <div><i class="fa-solid fa-envelope"></i> <a href="mailto:${escapeHTML(sub.email)}">${escapeHTML(sub.email)}</a></div>
          <div><i class="fa-solid fa-phone"></i> <a href="tel:${escapeHTML(sub.phone)}">${escapeHTML(sub.phone)}</a></div>
        </div>
      </td>
      <td><span class="service-pill ${pillClass}">${escapeHTML(sub.service)}</span></td>
      <td><div class="message-text">${escapeHTML(sub.message || 'Sin mensaje adicional')}</div></td>
      <td>
        <button onclick="deleteSubmission('${sub.id}')" class="btn btn-danger btn-delete" title="Eliminar consulta">
          <i class="fa-solid fa-trash"></i>
        </button>
      </td>
    `;

    submissionsTableBody.appendChild(row);
  });
}

// Delete Submission Callback
async function deleteSubmission(id) {
  const confirm = await Swal.fire({
    ...swalTheme,
    icon: 'warning',
    title: '¿Eliminar registro?',
    text: 'Esta acción no se puede deshacer.',
    iconColor: '#f59e0b',
    showCancelButton: true,
    cancelButtonText: 'Cancelar',
    cancelButtonColor: '#334155',
    confirmButtonText: 'Sí, eliminar',
    confirmButtonColor: '#a855f7'
  });

  if (!confirm.isConfirmed) return;

  try {
    const res = await fetch(`/api/submissions/${id}`, {
      method: 'DELETE'
    });

    const data = await res.json();

    if (res.ok && data.success) {
      loadDashboardData();
    } else {
      Swal.fire({
        ...swalTheme,
        icon: 'error',
        title: 'Error',
        text: data.error || 'Error al eliminar el registro.',
        iconColor: '#f87171'
      });
    }
  } catch (error) {
    console.error('Error deleting submission:', error);
    Swal.fire({
      ...swalTheme,
      icon: 'error',
      title: 'Error',
      text: 'Error al conectar con el servidor.',
      iconColor: '#f87171'
    });
  }
}

// Helper to escape HTML and prevent XSS
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// --- Scroll Reveal Animations ---
document.addEventListener('DOMContentLoaded', () => {
  // Configuración del observer
  const revealOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.15
  };

  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target); // Solo animar una vez
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, revealOptions);

  // Seleccionar los elementos a animar
  const revealElements = document.querySelectorAll('.service-card, .portfolio-item, .contact-card, .section-header');
  
  revealElements.forEach((el, index) => {
    el.classList.add('reveal');
    
    // Add staggering delay based on index within row/grid
    if (el.classList.contains('service-card')) {
      el.classList.add(`reveal-delay-${(index % 3) + 1}`);
    } else if (el.classList.contains('portfolio-item')) {
      el.classList.add(`reveal-delay-${(index % 2) + 1}`);
    }

    revealObserver.observe(el);
  });
});


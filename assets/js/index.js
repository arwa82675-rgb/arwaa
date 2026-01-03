const sections = document.querySelectorAll('.app-section');
const navLinks = document.querySelectorAll('.nav-link');
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');

const apodImage = document.getElementById('apod-image');
const apodTitle = document.getElementById('apod-title');
const apodExplanation = document.getElementById('apod-explanation');
const apodDateDisplay = document.getElementById('apod-date');
const apodDateInput = document.getElementById('apod-date-input');
const loadDateBtn = document.getElementById('load-date-btn');
const todayApodBtn = document.getElementById('today-apod-btn');

function initNavigation() {
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = link.getAttribute('data-section');

            navLinks.forEach(l => {
                l.classList.remove('bg-blue-500/10', 'text-blue-400');
                l.classList.add('text-slate-300');
            });
            link.classList.add('bg-blue-500/10', 'text-blue-400');
            link.classList.remove('text-slate-300');

            sections.forEach(section => {
                if (section.id === targetSection) {
                    section.classList.remove('hidden');
                } else {
                    section.classList.add('hidden');
                }
            });

            if (window.innerWidth < 1024 && sidebar) {
                sidebar.classList.remove('sidebar-open');
            }
        });
    });

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('sidebar-open');
        });
    }
}

async function fetchAPOD(date = '') {
    const apiKey = 'DEMO_KEY';

    const loading = document.getElementById('apod-loading');
    if (loading) loading.classList.remove('hidden');
    if (apodImage) apodImage.classList.add('opacity-40');

    updateText('apod-title', 'Syncing with NASA...');
    updateText('apod-explanation', 'Retrieving data from the deep space network...');
    updateText('apod-date-detail', '...');
    updateText('apod-date-info', '...');

    try {
        let url = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}${date ? `&date=${date}` : ''}&thumbs=true`;
        let response = await fetch(url);
        let data = await response.json();

        if (!response.ok && !date) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            url = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}&date=${yesterdayStr}&thumbs=true`;
            response = await fetch(url);
            data = await response.json();
        }

        if (response.ok) {
            updateText('apod-title', data.title);
            updateText('apod-explanation', data.explanation);
            updateText('apod-date', `Astronomy Picture of the Day - ${formatDate(data.date)}`);
            updateText('apod-date-detail', `<i class="far fa-calendar mr-2"></i>${data.date}`, true);
            updateText('apod-date-info', data.date);
            updateText('apod-media-type', data.media_type);
            updateText('apod-copyright', data.copyright ? `© ${data.copyright}` : '© NASA Public Domain');

            let imageUrl = data.url;
            if (data.media_type === 'video') {
                imageUrl = data.thumbnail_url || 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=1000';
            }

            if (apodImage) {
                apodImage.src = imageUrl;
                apodImage.onload = () => apodImage.classList.remove('opacity-40');
            }

            if (apodDateInput) apodDateInput.value = data.date;
            const dateLabel = document.querySelector('.date-input-wrapper span');
            if (dateLabel) dateLabel.innerText = formatDate(data.date);

        } else {
            throw new Error(data.msg || "API Limit reached");
        }

    } catch (error) {
        console.error("NASA APOD Error:", error);
        handleApodError(error.message);
    } finally {
        if (loading) loading.classList.add('hidden');
    }
}

function handleApodError(msg) {
    updateText('apod-title', "Space Link Interrupted");
    updateText('apod-explanation', "The NASA server is busy or the rate limit for DEMO_KEY has been reached. Please try getting your own API key at api.nasa.gov.");
    if (apodImage) {
        apodImage.src = "https://images.unsplash.com/photo-1464802686167-b939a67e06a1?q=80&w=1000";
        apodImage.classList.remove('opacity-40');
    }
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

async function fetchLaunches() {
    const url = 'https://lldev.thespacedevs.com/2.2.0/launch/upcoming/?limit=10';

    try {
        const response = await fetch(url);
        const data = await response.json();
        const launches = data.results;

        if (!launches || launches.length === 0) return;

        updateText('launches-count', `${launches.length} Launches`);
        updateText('launches-count-mobile', launches.length);

        const featured = launches[0];
        const featuredSection = document.getElementById('featured-launch');
        if (featuredSection && featured) {
            const titleEl = featuredSection.querySelector('h3');
            if (titleEl) titleEl.innerText = featured.name;

            const descEl = featuredSection.querySelector('p.text-slate-300');
            if (descEl) descEl.innerText = featured.mission?.description || "A mission into the unknown...";

            const imgBox = featuredSection.querySelector('.bg-slate-800');
            if (imgBox) {
                const launchImg = featured.image || './assets/images/launch-placeholder.png';
                imgBox.innerHTML = `<img src="${launchImg}" class="w-full h-full object-cover rounded-2xl" onerror="this.src='./assets/images/launch-placeholder.png'">`;
            }

            const infoSpans = featuredSection.querySelectorAll('.flex.items-center.gap-2 span');
            if (infoSpans.length >= 2) {
                infoSpans[0].innerText = featured.launch_service_provider?.name || 'Space Agency';
                infoSpans[1].innerText = featured.rocket?.configuration?.name || 'Rocket';
            }

            const countdownVal = featuredSection.querySelector('.text-2xl.font-bold');
            if (countdownVal) {
                const diffTime = new Date(featured.net) - new Date();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                countdownVal.innerText = diffDays > 0 ? diffDays : 0;
            }

            const stats = featuredSection.querySelectorAll('.font-semibold');
            if (stats.length >= 6) {
                const netDate = new Date(featured.net);
                stats[2].innerText = netDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                stats[3].innerText = netDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " UTC";
                stats[4].innerText = featured.pad?.location?.name || "Global Launchpad";
                stats[5].innerText = featured.pad?.location?.country_code || "USA";
            }
        }

        const launchesGrid = document.getElementById('launches-grid');
        if (!launchesGrid) return;

        launchesGrid.innerHTML = '';

        launches.forEach((launch) => {
            const dateObj = new Date(launch.net);
            const card = `
                <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
                    <div class="relative h-48 bg-slate-900/50">
                        <img src="${launch.image || './assets/images/launch-placeholder.png'}" 
                             class="w-full h-full object-cover"
                             onerror="this.src='./assets/images/launch-placeholder.png'">
                        <div class="absolute top-3 right-3">
                            <span class="px-3 py-1 bg-blue-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                                ${launch.status?.abbrev || 'TBD'}
                            </span>
                        </div>
                    </div>
                    <div class="p-5">
                        <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${launch.name}</h4>
                        <p class="text-sm text-slate-400 mb-4">${launch.launch_service_provider?.name || 'Space Agency'}</p>
                        <div class="space-y-2 mb-4 text-sm text-slate-300">
                            <div class="flex items-center gap-2"><i class="fas fa-calendar text-slate-500"></i> ${dateObj.toLocaleDateString()}</div>
                            <div class="flex items-center gap-2"><i class="fas fa-clock text-slate-500"></i> ${dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                            <div class="flex items-center gap-2"><i class="fas fa-rocket text-slate-500"></i> ${launch.rocket?.configuration?.name || 'Rocket'}</div>
                        </div>
                        <button class="w-full py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">View Details</button>
                    </div>
                </div>
            `;
            launchesGrid.innerHTML += card;
        });
    } catch (err) { console.error("Launches Error:", err); }
}

async function fetchPlanetData(planetId) {
    try {
        const response = await fetch(`https://api.le-systeme-solaire.net/rest/bodies/${planetId}`);
        const data = await response.json();

        updateText('planet-detail-name', data.englishName);
        updateText('planet-detail-description', `${data.englishName} is a ${data.bodyType}. It has ${data.moons ? data.moons.length : 0} moons and was discovered by ${data.discoveredBy || 'Ancient Astronomers'}.`);
        updateText('planet-distance', `${(data.semimajorAxis / 1000000).toFixed(1)}M km`);
        updateText('planet-radius', `${data.meanRadius.toLocaleString()} km`);
        updateText('planet-mass', `${data.mass?.massValue.toFixed(2) || '0'} × 10^{${data.mass?.massExponent || '0'}} kg`);
        updateText('planet-gravity', `${data.gravity} m/s²`);
        updateText('planet-moons', data.moons ? data.moons.length : 0);
        updateText('planet-temp', `${(data.avgTemp - 273.15).toFixed(1)}°C`);

        const pImg = document.getElementById('planet-detail-image');
        if (pImg) pImg.src = `./assets/images/${data.englishName.toLowerCase()}.png`;
    } catch (err) { console.error(err); }
}

function updateText(id, content, isHTML = false) {
    const el = document.getElementById(id);
    if (el) { el[isHTML ? 'innerHTML' : 'innerText'] = content; }
}

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    fetchAPOD();
    fetchLaunches();

    if (loadDateBtn) {
        loadDateBtn.addEventListener('click', () => fetchAPOD(apodDateInput.value));
    }
    if (todayApodBtn) {
        todayApodBtn.addEventListener('click', () => {
            const today = new Date().toISOString().split('T')[0];
            fetchAPOD(today);
        });
    }

    document.querySelectorAll('.planet-card').forEach(card => {
        card.addEventListener('click', () => {
            fetchPlanetData(card.getAttribute('data-planet-id'));
            document.querySelectorAll('.planet-card').forEach(c => c.classList.remove('ring-2', 'ring-blue-500'));
            card.classList.add('ring-2', 'ring-blue-500');
        });
    });
});
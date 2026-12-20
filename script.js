    const $ = (selector) => document.querySelector(selector);
    const book = $('#book');
    const leftPage = $('#leftPage');
    const rightPage = $('#rightPage');
    const turnSheet = $('#turnSheet');
    const turnFront = $('#turnFront');
    const turnBack = $('#turnBack');
    const turnCurl = $('#turnCurl');
    const openButton = $('#openBook');
    const previousButton = $('#previousButton');
    const nextButton = $('#nextButton');
    const counter = $('#counter');
    const navigation = $('#navigation');
    const topTools = $('#topTools');
    const hint = $('#hint');
    const opening = $('#opening');
    const openingWrap = $('#openingWrap');
    const outro = $('#outro');
    const music = $('#music');
    const pageSound = $('#pageSound');
    const musicToggle = $('#musicToggle');
    const soundToggle = $('#soundToggle');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Audio file is expected beside index.html as ./dhann.mp3.
    music.addEventListener('error', () => {
      musicEnabled = false;
      setMusicUI();
      musicToggle.textContent = 'CHECK dhann.mp3';
    });

    let spreadIndex = 0;
    let opened = false;
    let busy = false;
    let musicEnabled = false;
    let soundEnabled = false;
    let turnFallback = null;
    let underPageSwapTimer = null;
    let activeTurnAnimation = null;
    let activeCurlAnimation = null;

    const photo = (number, caption) => `
      <figure class="photo-card" data-photo="${number}" role="button" tabindex="0" aria-label="Lihat foto ${number}">
        <img src="assets/memory-${String(number).padStart(2, '0')}.jpeg" alt="Kenangan ${number}" onerror="this.hidden=true;this.nextElementSibling.hidden=false">
        <div class="photo-placeholder" hidden>ADD PHOTO ${String(number).padStart(2, '0')}</div>
        <figcaption>${caption}</figcaption>
      </figure>`;

    const spreads = [
      {
        left: '',
        right: `<div class="page-content" style="text-align:center;align-items:center">
          <span class="page-index">02 / A MEMORY</span>
          <p class="page-kicker">FRAGMENTS OF US</p>
          ${photo(1, 'A moment, held still.')}
          <p class="page-copy" style="text-align:center">Ada hal sederhana yang baru terasa berharga ketika kita melihatnya kembali.</p>
          <span class="page-foot">SOMEWHERE IN OUR STORY</span>
        </div>`
      },
      {
        left: `<div class="page-content">
          <span class="page-index">03 / LITTLE THINGS</span>
          <p class="page-kicker">THE DETAILS I REMEMBER</p>
          <h2 class="page-title">Little things,<br><em>lasting feelings.</em></h2>
          <div class="photo-grid">${photo(2, 'one little day')}${photo(3, 'another little moment')}</div>
          <p class="quote">“Barangkali yang paling membekas memang bukan peristiwa besar, melainkan hal-hal kecil.”</p>
          <span class="page-foot">COLLECTED WITHOUT A DATE</span>
        </div>`,
        right: `<div class="page-content" style="text-align:center;align-items:center">
          <span class="page-index">04 / A SMALL GIFT</span>
          <p class="page-kicker">A DIGITAL BOUQUET</p>
          <h2 class="page-title">A flower for<br><em>every little thing.</em></h2>
          <div class="flower-art"><span>✿</span><span>✽</span><span>❀</span></div>
          <p class="bouquet-message" id="bouquetMessage">Ada bunga untuk setiap hal kecil yang ingin kusyukuri.</p>
          <button class="small-button" id="flowerNote" type="button">PICK A FLOWER</button>
          <span class="page-foot">A GIFT MADE OF WORDS</span>
        </div>`
      },
      {
        left: `<div class="page-content">
          <span class="page-index">05 / UNSENT WORDS</span>
          <p class="page-kicker">A LETTER, JUST BECAUSE</p>
          <h2 class="page-title">To you,<br><em>in these pages.</em></h2>
          <div class="letter-paper">
            <p>Ada banyak hal yang tidak selalu sempat disampaikan. Bukan karena tidak penting, justru karena kadang perasaan lebih dulu hadir daripada kata-kata.</p>
            <p>Kalau suatu hari kita membaca halaman ini lagi, semoga yang tersisa bukan hanya ingatan tentang apa yang pernah terjadi, tetapi juga rasa syukur karena kita pernah menjalaninya.</p>
            <div class="signature">— dari seseorang yang mengingat</div>
          </div>
          <span class="page-foot">WITH WORDS I COULD NOT ALWAYS SAY</span>
        </div>`,
        right: `<div class="page-content" style="text-align:center;align-items:center">
          <span class="page-index">06 / OUR LITTLE SOUNDTRACK</span>
          <p class="page-kicker">A SONG TO COME BACK TO</p>
          <h2 class="page-title">Some songs<br><em>keep a memory.</em></h2>
          <div class="playlist">
            <div class="vinyl" id="vinyl"></div>
            <p class="track-name">Our little soundtrack</p>
            <p class="page-kicker" style="margin-top:7px">A SONG THAT FEELS LIKE US</p>
            <button class="small-button" id="trackButton" type="button">PLAY OUR SONG</button>
          </div>
          <p class="page-copy" style="text-align:center">Putar ketika ingin mengingat kembali potongan cerita yang pernah kita punya.</p>
          <span class="page-foot">PRESS PLAY WHEN YOU ARE READY</span>
        </div>`
      },
      {
        left: `<div class="page-content" style="text-align:center;align-items:center">
          <span class="page-index">07 / A FEW REASONS</span>
          <p class="page-kicker">THINGS I AM GRATEFUL FOR</p>
          <h2 class="page-title">Little reasons,<br><em>kept close.</em></h2>
          <div class="jar"><span style="--r:-9deg"></span><span style="--r:8deg"></span><span style="--r:-5deg"></span><span style="--r:12deg"></span><span style="--r:-4deg"></span></div>
          <button class="small-button" id="reasonButton" type="button">PICK A LITTLE NOTE</button>
          <p class="reason-output" id="reasonOutput">Ada banyak hal kecil yang mungkin tidak pernah kusebutkan satu per satu.</p>
          <span class="page-foot">A JAR FULL OF UNSAID THANKS</span>
        </div>`,
        right: `<div class="page-content" style="text-align:center;align-items:center">
          <span class="page-index">08 / THE LAST PAGE</span>
          <p class="page-kicker">THE FINAL CHAPTER</p>
          <h2 class="final-quote">Tentang waktu,<br><em>dan kamu.</em></h2>
          <div class="ornament">❧</div>
          <p class="page-copy" style="text-align:center">Waktu membawa banyak hal datang dan pergi. Ada percakapan yang perlahan memudar, hari-hari yang tak lagi sama, dan kenangan yang sesekali pulang tanpa diminta.</p>
          <p class="page-copy" style="text-align:center">Sejak 2023, ada satu nama yang tetap punya tempat di antara cerita-cerita ini.</p>
          <p class="quote">Dan sampai halaman ini ditulis,<br><em>orangnya masih sama.</em></p>
          <span class="page-foot">SOME STORIES ARE WORTH KEEPING</span>
        </div>`
      }
    ];

    function updateCounter() {
      const firstPage = spreadIndex === 0 ? 1 : spreadIndex * 2 + 1;
      const lastPage = firstPage + 1;
      counter.textContent = `${String(firstPage).padStart(2, '0')}–${String(lastPage).padStart(2, '0')} / 08`;
      previousButton.disabled = spreadIndex === 0 || busy;
      nextButton.textContent = spreadIndex === spreads.length - 1 ? 'CLOSE BOOK ↗' : 'NEXT →';
    }

    function renderSpread(index) {
      const spread = spreads[index];
      leftPage.innerHTML = spread.left;
      rightPage.innerHTML = spread.right;
      book.classList.toggle('has-turned', index > 0);
      updateCounter();
      setMusicUI();
    }

    function playPageTurn() {
      if (!soundEnabled) return;
      pageSound.currentTime = 0;
      pageSound.volume = .22;
      pageSound.play().catch(() => {});
    }

    function setMusicUI() {
      musicToggle.textContent = musicEnabled ? '♫ MUSIC ON' : '♫ MUSIC OFF';
      const vinyl = $('#vinyl');
      if (vinyl) vinyl.classList.toggle('playing', musicEnabled);
      const trackButton = $('#trackButton');
      if (trackButton) trackButton.textContent = musicEnabled ? 'PAUSE OUR SONG' : 'PLAY OUR SONG';
    }

    function startStoryMusic() {
      // Dipanggil langsung dari klik OPEN THE BOOK agar diizinkan oleh kebijakan autoplay browser.
      // Musik tetap loop dan tidak dihentikan ketika buku ditutup menuju ending.
      music.loop = true;
      music.volume = 0.42;

      const playback = music.play();
      if (playback && typeof playback.then === 'function') {
        playback.then(() => {
          musicEnabled = true;
          setMusicUI();
        }).catch(() => {
          musicEnabled = false;
          setMusicUI();
          musicToggle.textContent = music.error ? 'CHECK dhann.mp3' : 'CLICK MUSIC TO PLAY';
        });
      } else {
        musicEnabled = true;
        setMusicUI();
      }
    }

    async function toggleMusic() {
      music.loop = true;
      if (music.paused) {
        try {
          await music.play();
          musicEnabled = true;
        } catch (error) {
          musicEnabled = false;
          setMusicUI();
          musicToggle.textContent = music.error ? 'CHECK dhann.mp3' : 'CLICK MUSIC TO PLAY';
          return;
        }
      } else {
        music.pause();
        musicEnabled = false;
      }
      setMusicUI();
    }

    function openBook() {
      if (opened || busy) return;
      startStoryMusic();
      busy = true;
      openButton.disabled = true;
      spreadIndex = 0;
      renderSpread(0);

      // Saat tertutup, seluruh spread disembunyikan. Ketika sampul mulai berputar,
      // halaman 02 muncul di kanan dan halaman 01 ikut bergerak bersama sisi dalam sampul.
      requestAnimationFrame(() => book.classList.add('is-opening'));

      const duration = reducedMotion ? 80 : 1700;
      window.setTimeout(() => {
        book.classList.remove('is-opening');
        book.classList.add('is-open');
        opened = true;
        busy = false;
        openingWrap.classList.add('opened');
        navigation.classList.add('visible');
        topTools.classList.add('visible');
        hint.classList.add('visible');
        updateCounter();
      }, duration);
    }

    function finishTurn(target) {
      if (turnFallback) window.clearTimeout(turnFallback);
      if (underPageSwapTimer) window.clearTimeout(underPageSwapTimer);
      turnFallback = null;
      underPageSwapTimer = null;

      if (activeTurnAnimation) {
        const animation = activeTurnAnimation;
        activeTurnAnimation = null;
        animation.onfinish = null;
        animation.cancel();
      }
      if (activeCurlAnimation) {
        activeCurlAnimation.cancel();
        activeCurlAnimation = null;
      }

      turnSheet.className = 'turn-sheet';
      book.classList.remove('is-turning-forward', 'is-turning-backward');
      turnFront.innerHTML = '';
      turnBack.innerHTML = '';
      spreadIndex = target;
      renderSpread(spreadIndex);
      busy = false;
      updateCounter();
    }

    function flipPage(direction) {
      if (!opened || busy) return;
      const target = spreadIndex + direction;
      if (target < 0) return;
      if (target >= spreads.length) {
        closeBookToOutro();
        return;
      }

      busy = true;
      updateCounter();
      playPageTurn();

      const forward = direction > 0;
      const currentIndex = spreadIndex;
      const current = spreads[currentIndex];
      const destination = spreads[target];
      const duration = reducedMotion ? 100 : 1280;

      // Siapkan sisi lembar yang bergerak sebelum animasi dimulai.
      // Untuk NEXT, halaman kanan tujuan diletakkan di bawah lembar yang sedang dibalik,
      // sehingga tidak ada halaman lama yang tampak terduplikasi di sisi kanan.
      turnSheet.className = `turn-sheet active ${forward ? 'forward' : 'prev backward'}`;
      book.classList.remove('is-turning-forward', 'is-turning-backward');
      book.classList.add(forward ? 'is-turning-forward' : 'is-turning-backward');

      if (forward) {
        turnFront.innerHTML = current.right;
        turnBack.innerHTML = destination.left;
        rightPage.innerHTML = destination.right;
      } else {
        turnFront.innerHTML = current.left;
        turnBack.innerHTML = destination.right;
        leftPage.innerHTML = destination.left;

        // Saat PREVIOUS, lembar bergerak dari kiri menuju kanan.
        // Ganti halaman kanan ketika lembar melewati engsel, saat sisi belakangnya
        // mulai menutup bidang kanan. Ini mencegah halaman tujuan muncul terlalu awal.
        underPageSwapTimer = window.setTimeout(() => {
          if (busy && spreadIndex === currentIndex) {
            rightPage.innerHTML = destination.right;
          }
          underPageSwapTimer = null;
        }, duration * 0.53);
      }

      // Satu lembar fisik dengan gerak yang sedikit terangkat.
      // Ketinggian bertambah ketika kertas melewati engsel, lalu turun perlahan
      // saat lembar mendarat di sisi seberang. Tidak ada animasi masuk pada konten.
      const forwardFrames = [
        { offset: 0, transform: 'translateZ(0px) rotateY(0deg) rotateX(0deg)', boxShadow: '0 1px 3px rgba(30, 15, 18, .035)' },
        { offset: .14, transform: 'translateZ(5px) rotateY(-16deg) rotateX(.35deg)', boxShadow: '-5px 2px 12px rgba(30, 15, 18, .10)' },
        { offset: .36, transform: 'translateZ(12px) rotateY(-61deg) rotateX(.8deg)', boxShadow: '-12px 4px 22px rgba(30, 15, 18, .17)' },
        { offset: .50, transform: 'translateZ(15px) rotateY(-90deg) rotateX(0deg)', boxShadow: '-16px 5px 26px rgba(30, 15, 18, .21)' },
        { offset: .64, transform: 'translateZ(12px) rotateY(-119deg) rotateX(-.8deg)', boxShadow: '-12px 4px 22px rgba(30, 15, 18, .17)' },
        { offset: .86, transform: 'translateZ(5px) rotateY(-164deg) rotateX(-.35deg)', boxShadow: '-5px 2px 12px rgba(30, 15, 18, .09)' },
        { offset: 1, transform: 'translateZ(0px) rotateY(-180deg) rotateX(0deg)', boxShadow: '0 1px 3px rgba(30, 15, 18, .025)' }
      ];

      const backwardFrames = [
        { offset: 0, transform: 'translateZ(0px) rotateY(0deg) rotateX(0deg)', boxShadow: '0 1px 3px rgba(30, 15, 18, .035)' },
        { offset: .14, transform: 'translateZ(5px) rotateY(16deg) rotateX(-.35deg)', boxShadow: '5px 2px 12px rgba(30, 15, 18, .10)' },
        { offset: .36, transform: 'translateZ(12px) rotateY(61deg) rotateX(-.8deg)', boxShadow: '12px 4px 22px rgba(30, 15, 18, .17)' },
        { offset: .50, transform: 'translateZ(15px) rotateY(90deg) rotateX(0deg)', boxShadow: '16px 5px 26px rgba(30, 15, 18, .21)' },
        { offset: .64, transform: 'translateZ(12px) rotateY(119deg) rotateX(.8deg)', boxShadow: '12px 4px 22px rgba(30, 15, 18, .17)' },
        { offset: .86, transform: 'translateZ(5px) rotateY(164deg) rotateX(.35deg)', boxShadow: '5px 2px 12px rgba(30, 15, 18, .09)' },
        { offset: 1, transform: 'translateZ(0px) rotateY(180deg) rotateX(0deg)', boxShadow: '0 1px 3px rgba(30, 15, 18, .025)' }
      ];

      // Strip tipis di tepi bebas ikut melengkung saat lembar terangkat.
      // Ini memberi highlight dan bayangan lipatan seperti kertas yang sedikit menggulung.
      const forwardCurlFrames = [
        { offset: 0, transform: 'translateZ(1px) rotateY(0deg)', opacity: .25 },
        { offset: .18, transform: 'translateZ(3px) rotateY(-12deg)', opacity: .72 },
        { offset: .46, transform: 'translateZ(5px) rotateY(-27deg)', opacity: .98 },
        { offset: .62, transform: 'translateZ(4px) rotateY(-21deg)', opacity: .88 },
        { offset: .88, transform: 'translateZ(2px) rotateY(-7deg)', opacity: .52 },
        { offset: 1, transform: 'translateZ(1px) rotateY(0deg)', opacity: .25 }
      ];
      const backwardCurlFrames = [
        { offset: 0, transform: 'translateZ(1px) rotateY(0deg)', opacity: .25 },
        { offset: .18, transform: 'translateZ(3px) rotateY(12deg)', opacity: .72 },
        { offset: .46, transform: 'translateZ(5px) rotateY(27deg)', opacity: .98 },
        { offset: .62, transform: 'translateZ(4px) rotateY(21deg)', opacity: .88 },
        { offset: .88, transform: 'translateZ(2px) rotateY(7deg)', opacity: .52 },
        { offset: 1, transform: 'translateZ(1px) rotateY(0deg)', opacity: .25 }
      ];

      // Pergerakan lembar dan tepi lipat berjalan pada timeline yang sama.
      activeTurnAnimation = turnSheet.animate(
        forward ? forwardFrames : backwardFrames,
        {
          duration,
          easing: 'cubic-bezier(.42, .02, .24, 1)',
          fill: 'forwards'
        }
      );
      activeCurlAnimation = turnCurl.animate(
        forward ? forwardCurlFrames : backwardCurlFrames,
        {
          duration,
          easing: 'cubic-bezier(.42, .02, .24, 1)',
          fill: 'forwards'
        }
      );

      activeTurnAnimation.onfinish = () => finishTurn(target);
      turnFallback = window.setTimeout(() => finishTurn(target), duration + 180);
    }

    async function closeBookToOutro() {
      if (!opened || busy) return;
      busy = true;
      navigation.classList.remove('visible');
      topTools.classList.remove('visible');
      hint.classList.remove('visible');
      // Jangan hentikan musik di sini. Lagu terus berjalan dan mengulang
      // selama adegan penutup sampai pengunjung menekan tombol musik.
      book.classList.remove('is-open');
      book.classList.add('is-closing');
      const duration = reducedMotion ? 80 : 1650;
      await new Promise(resolve => window.setTimeout(resolve, duration));
      book.classList.remove('is-closing', 'has-turned');
      opening.classList.add('leaving');
      opened = false;
      busy = false;
      revealFlowers();
      outro.classList.add('visible', 'garden-growing');

      // Tanaman tumbuh lebih dulu. Judul menyusul, lalu foto muncul satu per satu.
      window.setTimeout(() => outro.classList.add('intro-visible'), 2950);
      window.setTimeout(() => outro.classList.add('photos-visible'), 3700);
    }

    function revealFlowers() {
      if (outro.dataset.flowersAdded === 'true') return;
      outro.dataset.flowersAdded = 'true';

      const garden = $('#outroGarden');
      const plants = [
        { x: 2,  height: 210, delay: 0.00, scale: .72, color: '#d6a0ad' },
        { x: 9,  height: 292, delay: 0.12, scale: .94, color: '#c98d9b' },
        { x: 17, height: 180, delay: 0.30, scale: .68, color: '#e4b9b8' },
        { x: 26, height: 235, delay: 0.42, scale: .79, color: '#d5a6a0' },
        { x: 35, height: 168, delay: 0.58, scale: .65, color: '#e4b9b8' },
        { x: 65, height: 175, delay: 0.48, scale: .68, color: '#e4b9b8' },
        { x: 74, height: 238, delay: 0.34, scale: .82, color: '#d8a7b1' },
        { x: 83, height: 190, delay: 0.22, scale: .70, color: '#e4b9b8' },
        { x: 91, height: 300, delay: 0.08, scale: .96, color: '#c98d9b' },
        { x: 98, height: 220, delay: 0.62, scale: .74, color: '#d6a0ad' }
      ];
      const angles = [0, 60, 120, 180, 240, 300];

      plants.forEach((spec) => {
        const plant = document.createElement('div');
        plant.className = 'outro-plant';
        plant.style.setProperty('--x', `${spec.x}%`);
        plant.style.setProperty('--height', `${spec.height}px`);
        plant.style.setProperty('--grow-delay', `${spec.delay}s`);
        plant.style.setProperty('--plant-scale', spec.scale);
        plant.style.setProperty('--flower-color', spec.color);
        plant.innerHTML = `
          <span class="garden-stem"></span>
          <span class="garden-leaf leaf-left leaf-one"></span>
          <span class="garden-leaf leaf-right leaf-two"></span>
          <span class="garden-leaf leaf-left leaf-three"></span>
          <span class="garden-leaf leaf-right leaf-four"></span>
          <span class="garden-bloom">
            ${angles.map(angle => `<i class="garden-petal" style="--angle:${angle}deg"></i>`).join('')}
            <i class="garden-center"></i>
          </span>`;
        garden.appendChild(plant);
      });

      // Partikel, kelopak dan kilau lama tetap dipakai, sekarang ditempatkan
      // di dalam layer ending supaya tetap terlihat di atas background outro.
      const floatingSymbols = ['✿', '✧', '❀', '·', '♡', '✦', '✽'];
      const floatingColors = ['#d8a5ae', '#e7c2b4', '#c38a98', '#d8c3a0'];

      for (let i = 0; i < 22; i++) {
        const particle = document.createElement('span');
        particle.className = i % 3 === 0 ? 'outro-flower' : 'outro-particle';
        particle.textContent = i % 3 === 0 ? floatingSymbols[i % floatingSymbols.length] : '';
        particle.style.setProperty('--x', `${(i * 37 + 4) % 98}%`);
        particle.style.setProperty('--size', `${9 + (i % 5) * 4}px`);
        particle.style.setProperty('--color', floatingColors[i % floatingColors.length]);
        particle.style.setProperty('--duration', `${12 + (i % 7) * 2.1}s`);
        particle.style.setProperty('--delay', `${-(i % 9) * 1.7}s`);
        particle.style.setProperty('--drift', `${-34 + (i % 8) * 10}px`);
        garden.appendChild(particle);
      }

      // Kilau kecil seperti debu cahaya tetap berpendar setelah taman tumbuh.
      const motes = ['✧', '·', '♡', '✦', '❀', '·', '✧', '✽'];
      for (let i = 0; i < 16; i++) {
        const mote = document.createElement('span');
        mote.className = 'outro-mote';
        mote.textContent = motes[i % motes.length];
        mote.style.setProperty('--x', `${(i * 31 + 6) % 96}%`);
        mote.style.setProperty('--y', `${14 + (i * 17) % 56}%`);
        mote.style.setProperty('--mote-delay', `${1.9 + (i % 6) * .2}s`);
        mote.style.setProperty('--mote-duration', `${3.4 + (i % 4) * .6}s`);
        garden.appendChild(mote);
      }
    }

    // Event delegation menjaga tombol yang dibuat ulang setiap pindah halaman tetap berfungsi.
    document.addEventListener('click', (event) => {
      const photoCard = event.target.closest('[data-photo]');
      if (photoCard) {
        const number = Number(photoCard.dataset.photo);
        const imagePath = `assets/memory-${String(number).padStart(2, '0')}.jpeg`;
        $('#dialogPhoto').style.backgroundImage = `url("${imagePath}")`;
        $('#dialogCaption').textContent = photoCard.querySelector('figcaption')?.textContent || 'A moment to keep';
        $('#memoryDialog').showModal();
        return;
      }

      if (event.target.closest('#flowerNote')) {
        const notes = [
          'Untuk hal-hal kecil yang membuat hari terasa lebih ringan.',
          'Untuk setiap tawa yang masih tinggal dalam ingatan.',
          'Untuk waktu yang pernah kita bagi.',
          'Untuk cerita sederhana yang ingin kusimpan lebih lama.'
        ];
        $('#bouquetMessage').textContent = notes[Math.floor(Math.random() * notes.length)];
      }

      if (event.target.closest('#reasonButton')) {
        const notes = [
          'Caramu hadir sering membuat hal biasa terasa lebih baik.',
          'Ada tawa kecil yang masih kuingat sampai sekarang.',
          'Kamu punya cara sendiri membuat momen terasa berarti.',
          'Sejak 2023, ada seseorang yang tetap sama di halaman-halaman ini.'
        ];
        $('#reasonOutput').textContent = notes[Math.floor(Math.random() * notes.length)];
      }

      if (event.target.closest('#trackButton')) toggleMusic();
    });

    openButton.addEventListener('click', openBook);
    nextButton.addEventListener('click', () => flipPage(1));
    previousButton.addEventListener('click', () => flipPage(-1));
    musicToggle.addEventListener('click', toggleMusic);
    soundToggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundToggle.textContent = soundEnabled ? '⌁ PAGE SOUND ON' : '⌁ PAGE SOUND OFF';
    });
    $('#dialogClose').addEventListener('click', () => $('#memoryDialog').close());
    $('#restart').addEventListener('click', () => window.location.reload());

    document.addEventListener('keydown', (event) => {
      if ($('#memoryDialog').open) return;
      if (event.key === 'ArrowRight') flipPage(1);
      if (event.key === 'ArrowLeft') flipPage(-1);
      if (event.key === 'Escape' && outro.classList.contains('visible')) window.location.reload();
    });

    let touchStartX = 0;
    book.addEventListener('touchstart', (event) => {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    book.addEventListener('touchend', (event) => {
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 60) flipPage(delta < 0 ? 1 : -1);
    }, { passive: true });

    $('#memoryDialog').addEventListener('click', (event) => {
      if (event.target === $('#memoryDialog')) $('#memoryDialog').close();
    });

    // Foto outro tetap punya latar jika file foto belum dipasang.
    document.querySelectorAll('.outro-photo img').forEach((img) => {
      img.addEventListener('error', () => { img.style.opacity = '0'; });
    });

    for (let i = 0; i < 12; i++) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      petal.style.setProperty('--x', `${(i * 23) % 100}%`);
      petal.style.setProperty('--color', ['#d5a5ac', '#b98291', '#dfc0aa'][i % 3]);
      petal.style.setProperty('--duration', `${17 + (i % 6) * 3}s`);
      petal.style.setProperty('--delay', `${-(i * 2)}s`);
      petal.style.setProperty('--drift', `${-30 + (i % 5) * 15}px`);
      $('#ambient').appendChild(petal);
    }

    // Ornamen hati tipis di latar; dekoratif saja, tidak mengubah isi halaman.
    for (let i = 0; i < 9; i++) {
      const heart = document.createElement('span');
      heart.className = 'ambient-heart';
      heart.textContent = i % 3 === 0 ? '♡' : '✧';
      heart.style.setProperty('--x', `${(i * 29 + 8) % 100}%`);
      heart.style.setProperty('--heart-size', `${12 + (i % 3) * 5}px`);
      heart.style.setProperty('--duration', `${20 + (i % 5) * 3}s`);
      heart.style.setProperty('--delay', `${-(i * 3)}s`);
      heart.style.setProperty('--drift', `${-24 + (i % 5) * 12}px`);
      $('#ambient').appendChild(heart);
    }

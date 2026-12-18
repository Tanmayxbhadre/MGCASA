// Project the firm's markets onto a slowly turning globe centred on India.
(() => {
  const canvas = document.getElementById('market-globe');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const smallScreen = matchMedia('(width < 900px)');
  const root = document.documentElement;
  const motionPaused = () => motion.matches || root.hasAttribute('data-motion-paused');
  const radians = Math.PI / 180;
  const tilt = 19 * radians;
  const sinTilt = Math.sin(tilt), cosTilt = Math.cos(tilt);
  let light = root.dataset.theme === 'light';
  let frame = 0, visible = false;

  function locationOnSphere(lat, lon) {
    const radius = Math.cos(lat * radians);
    return [radius * Math.sin(lon * radians), Math.sin(lat * radians), radius * Math.cos(lon * radians)];
  }

  const hub = locationOnSphere(19, 73);
  const markets = [[51.5, -.1], [25.2, 55.3], [1.3, 103.8], [-34, 151], [43.6, -79], [40.7, -74]];
  const routes = markets.map(([lat, lon]) => {
    const end = locationOnSphere(lat, lon);
    const angle = Math.acos(hub.reduce((sum, n, i) => sum + n * end[i], 0));
    // Great-circle paths, lifted above the surface in the middle of each flight.
    return Array.from({ length: 65 }, (_, step) => {
      const t = step / 64;
      const height = 1 + Math.sin(t * Math.PI) * Math.min(.22, angle * .22);
      return hub.map((n, i) => height * (n * Math.sin((1 - t) * angle) +
        end[i] * Math.sin(t * angle)) / Math.sin(angle));
    });
  });

  const grid = [];
  for (let i = -75; i <= 75; i += 15) {
    grid.push(Array.from({length: 121}, (_, k) => locationOnSphere(i, k * 3)));
  }
  for (let i = 0; i < 360; i += 15) {
    grid.push(Array.from({length: 61}, (_, k) => locationOnSphere(k * 3 - 90, i)));
  }

  function render() {
    frame = 0;
    const box = canvas.getBoundingClientRect();
    const progress = (motionPaused() || smallScreen.matches) ? .5 : (innerHeight - box.top) / (innerHeight + box.height);
    const bearing = (42 + progress * 48) * radians;
    const cos = Math.cos(bearing), sin = Math.sin(bearing);
    // Reuse the projected coordinates rather than allocating per point per frame.
    let x, y, z;
    function project(point) {
      const depth = point[0] * sin + point[2] * cos;
      x = point[0] * cos - point[2] * sin;
      y = depth * sinTilt - point[1] * cosTilt;
      z = depth * cosTilt + point[1] * sinTilt;
    }

    const unit = canvas.width / 2.44;
    ctx.setTransform(unit, 0, 0, unit, canvas.width / 2, canvas.height / 2);
    ctx.clearRect(-1.22, -1.22, 2.44, 2.44);
    const gold = light ? '#845609' : '#ffdc86';
    const glint = light ? '#6d4200' : '#fff6cf';
    function dot(cx, cy, size) {
      ctx.beginPath();
      ctx.arc(cx, cy, size, 0, 2 * Math.PI);
      ctx.fill();
    }
    const ocean = ctx.createRadialGradient(-.36, -.44, .04, 0, 0, 1);
    ocean.addColorStop(0, light ? '#fffdf5eb' : '#423721c9');
    ocean.addColorStop(.78, light ? '#fff7e4db' : '#100f0feb');
    ocean.addColorStop(1, light ? '#dfc994d9' : '#312614ed');
    ctx.fillStyle = ocean;
    dot(0, 0, 1);
    ctx.lineWidth = .004;
    ctx.strokeStyle = gold;
    ctx.globalAlpha = .8;
    ctx.stroke();

    function stroke(points) {
      let drawing = false;
      ctx.beginPath();
      for (const point of points) {
        project(point);
        if (z < 0 && x*x + y*y < 1.00001) {
          drawing = false;
          continue;
        }
        if (drawing) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        drawing = true;
      }
      ctx.stroke();
    }
    ctx.globalAlpha = .2;
    ctx.lineWidth = .0025;
    grid.forEach(stroke);

    ctx.globalAlpha = .94;
    ctx.fillStyle = gold;
    ctx.beginPath();
    for (const point of land) {
      project(point);
      if (z <= 0) continue;
      const radius = .005 + .007 * z;
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
    }
    ctx.fill();

    function beacon(point, radius) {
      project(point);
      if (z < 0 && x*x + y*y <= 1.00001) return;
      ctx.globalAlpha = .24;
      ctx.fillStyle = gold;
      dot(x, y, radius * 2.5);
      ctx.globalAlpha = 1;
      ctx.fillStyle = glint;
      dot(x, y, radius);
    }
    ctx.lineWidth = .005;
    ctx.strokeStyle = glint;
    routes.forEach(route => {
      ctx.globalAlpha = .74;
      stroke(route);
      beacon(route[64], .016);
    });
    beacon(hub, .024);
    ctx.globalAlpha = 1;
  }

  function sync() {
    light = root.dataset.theme === 'light';
    if (visible && !frame) frame = requestAnimationFrame(render);
  }

  const land = [];
  for (const [latitude, samples, ...ranges] of landRows()) {
    if ((latitude + 56) % 2.5 !== 0) continue;
    for (let i = 0; i < ranges.length; i += 2) {
      for (let j = ranges[i]; j < ranges[i + 1]; j++) {
        if (j % 2 === 0) land.push(locationOnSphere(latitude, 360 * j / samples - 180));
      }
    }
  }
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  const syncTracking = () => {
    window.removeEventListener('scroll', sync);
    if (visible && !motionPaused() && !smallScreen.matches) {
      window.addEventListener('scroll', sync, { passive: true });
    }
    if (visible) sync();
  };
  motion.addEventListener('change', syncTracking);
  document.addEventListener('mgcasa:motionchange', syncTracking);
  smallScreen.addEventListener('change', syncTracking);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncTracking();
    }).observe(canvas);
  } else {
    visible = true;
    sync();
  }

  // Natural Earth 1:50m land, sampled in 1.25° bands.
  // Each row contains latitude, sample count and pairs of start/end indices on land.
  function landRows() {
    return [
      [-54.75,166,51,53],
      [-53.5,171,53,54],
      [-52.25,176,52,55],
      [-51,181,53,56],
      [-49.75,186,54,58],
      [-48.5,191,57,61],
      [-47.25,195,58,62],
      [-46,200,59,63,193,195],
      [-44.75,205,61,66,198,200],
      [-43.5,209,63,67,190,191,204,205],
      [-42.25,213,63,69,193,195,208,210],
      [-41,217,64,71,196,198,214,215],
      [-39.75,221,66,73,218,220],
      [-38.5,225,67,76,202,203,204,205,222,224],
      [-37.25,229,68,79,204,210,226,227],
      [-36,233,70,80,205,206,207,214,229,230],
      [-34.75,237,72,81,82,83,195,197,209,218],
      [-33.5,240,73,85,133,138,197,203,210,221],
      [-32.25,244,74,87,135,142,201,209,213,226],
      [-31,247,75,89,136,145,203,229],
      [-29.75,250,76,91,137,147,205,232],
      [-28.5,253,77,93,138,150,207,235],
      [-27.25,256,78,94,139,152,210,237],
      [-26,259,79,95,141,154,212,240],
      [-24.75,262,80,97,142,157,163,166,214,242],
      [-23.5,264,81,99,143,158,165,167,216,243],
      [-22.25,267,82,103,145,160,166,170,218,245],
      [-21,269,83,105,145,161,168,171,176,177,222,246,258,259],
      [-19.75,271,83,106,146,162,169,173,227,247],
      [-18.5,273,84,107,146,165,170,174,229,248],
      [-17.25,275,83,108,147,167,172,176,231,244,246,249],
      [-16,277,82,109,148,170,174,177,235,245,248,251],
      [-14.75,279,81,110,149,172,177,179,237,239,241,245,250,253],
      [-13.5,280,6,7,81,110,150,172,178,179,242,246,251,252],
      [-12.25,281,81,111,152,173,179,180,243,248,252,253],
      [-11,283,81,113,153,174],
      [-9.75,284,81,114,153,174,236,238,240,241,259,261],
      [-8.5,285,81,115,154,174,233,234,236,237,238,240,242,244,254,256,259,260,267,268],
      [-7.25,286,80,116,154,175,228,233,254,260,268,269],
      [-6,286,79,116,153,174,228,229,250,251,253,261,262,264,266,267],
      [-4.75,287,79,114,153,175,226,228,239,240,253,260],
      [-3.5,287,80,113,153,176,225,228,235,237,239,241,246,247,251,259],
      [-2.25,288,80,109,152,177,225,228,233,238,240,242,250,251,254,256],
      [-1,288,71,72,80,103,104,108,152,178,223,224,225,228,232,238,240,241,242,243,249,252,253,254],
      [0.25,288,80,105,152,179,224,228,232,239,240,241],
      [1.5,288,81,105,152,180,224,226,227,228,232,239,244,245,246,247],
      [2.75,288,82,104,152,182,223,225,226,227,234,239],
      [4,287,82,103,151,182,221,223,224,227,235,238],
      [5.25,287,82,102,136,143,148,183,220,221,224,226,236,239],
      [6.5,286,82,98,135,183,207,208,223,224,236,237,240,241,242,243],
      [7.75,285,79,80,81,96,133,182,206,208,221,222,240,243],
      [9,284,76,78,79,81,82,94,132,182,203,204,220,221,225,226,235,236,241,242],
      [10.25,283,75,77,82,90,91,93,131,182,202,204,219,220,224,226],
      [11.5,282,74,76,84,85,87,88,129,175,180,182,201,204,219,220,222,227,237,238,239,240],
      [12.75,281,73,76,128,176,199,204,213,214,218,219,220,226,235,236],
      [14,279,69,75,127,172,173,177,198,202,216,225,233,235],
      [15.25,278,68,75,126,170,173,179,197,201,215,224,232,233],
      [16.5,276,63,71,126,169,171,179,195,202,211,212,213,221,231,232],
      [17.75,274,60,70,125,167,169,180,193,201,209,219,229,230],
      [19,272,58,64,67,70,82,85,124,165,168,180,192,201,207,216,219,220],
      [20.25,270,56,63,68,70,78,80,123,163,165,180,190,201,205,215],
      [21.5,268,56,62,69,70,76,77,122,162,164,179,186,188,189,199,203,215,216,217],
      [22.75,266,55,61,71,75,121,160,162,177,185,217,222,223],
      [24,263,51,52,54,61,120,158,160,174,181,218,220,221],
      [25.25,260,52,60,120,156,157,168,170,171,174,176,179,217],
      [26.5,258,49,50,51,60,71,72,119,154,156,166,170,215],
      [27.75,255,47,48,50,59,70,71,119,152,153,163,165,214],
      [29,252,46,47,48,60,69,70,119,149,150,160,162,212],
      [30.25,249,45,46,47,63,66,69,118,208],
      [31.5,246,44,68,117,134,137,142,147,206],
      [32.75,242,43,68,115,131,136,137,145,203,209,210],
      [34,239,41,68,115,127,144,200,208,209],
      [35.25,235,39,68,114,115,117,125,133,135,139,140,141,196,200,202,205,210],
      [36.5,232,38,68,112,113,117,123,135,136,137,139,140,194,198,200,204,207],
      [37.75,228,37,67,109,114,122,124,128,129,131,146,149,190,195,196,202,204],
      [39,224,35,66,107,112,113,114,122,123,125,127,129,143,146,186,190,192,199,201],
      [40.25,220,35,65,105,111,120,124,127,141,143,184,185,189,196,197],
      [41.5,216,34,66,103,110,116,118,120,126,127,130,133,138,141,186],
      [42.75,211,33,65,101,108,111,114,116,122,130,134,137,183,188,190],
      [44,207,33,64,66,67,103,109,110,111,113,120,127,131,133,182,185,187],
      [45.25,203,32,67,101,109,110,119,121,129,131,179,185,186],
      [46.5,198,31,65,99,116,117,119,120,127,129,176,177,178],
      [47.75,194,30,31,32,63,66,68,96,173],
      [49,189,29,30,31,59,60,61,64,67,94,170],
      [50.25,184,27,59,60,62,63,64,90,91,93,164,165,166],
      [51.5,179,27,62,89,90,92,160],
      [52.75,174,25,48,49,61,83,85,86,88,90,157,163,164],
      [54,169,24,46,48,58,80,82,84,85,89,151,158,160],
      [55.25,164,8,9,22,45,47,55,79,82,86,87,92,144,153,156],
      [56.5,159,9,10,20,21,22,41,46,53,78,79,84,85,86,87,89,141,149,152],
      [57.75,154,10,11,19,38,45,51,74,76,83,86,88,137,145,147],
      [59,148,9,11,18,36,42,46,47,48,77,82,84,133,140,141],
      [60.25,143,8,11,12,14,15,34,41,44,54,55,71,72,74,79,81,82,83,133,136,138],
      [61.5,137,6,33,39,42,50,53,71,76,77,129,130,135],
      [62.75,132,6,33,40,42,48,51,69,73,74,131],
      [64,126,7,32,33,34,38,41,45,49,56,58,67,71,72,76,77,126],
      [65.25,121,0,1,2,3,5,33,36,38,39,40,43,48,53,56,65,68,69,73,74,121],
      [66.5,115,0,3,5,30,34,38,41,47,62,80,81,115],
      [67.75,109,0,2,5,25,26,28,29,30,33,36,39,45,59,67,68,69,70,77,79,109],
      [69,103,5,18,20,21,22,23,24,27,28,33,37,45,56,62,69,71,72,73,74,100,101,103],
      [70.25,97,5,9,18,22,23,24,26,30,34,42,55,57,67,92],
      [71.5,91,0,1,17,20,23,28,33,41,59,60,63,64,65,84],
      [72.75,85,13,18,19,21,22,24,30,38,55,56,59,60,62,74,76,77],
      [74,79,13,14,18,20,28,35,52,53,59,64],
      [75.25,73,13,16,17,21,25,33,48,49,55,60,65,66,67,68],
      [76.5,67,11,12,15,19,21,31,46,47,53,55],
      [77.75,61,17,18,19,28],
      [79,55,12,13,14,16,17,25,30,31,43,44],
      [80.25,49,12,15,16,23,27,28,31,33,37,38],
      [81.5,43,11,14,15,19,20,21],
      [82.75,36,10,12,14,16]
    ];
  }
})();

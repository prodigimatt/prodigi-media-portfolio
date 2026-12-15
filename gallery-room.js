const stage = document.querySelector('.room-stage');
const toolbar = document.querySelector('.room-toolbar');
const links = Array.from(document.querySelectorAll('.room-links a'));

async function mountRoom() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
  const renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#dfd4c6');
  const camera = new THREE.PerspectiveCamera(52, 1, .1, 45);
  const wall = new THREE.MeshStandardMaterial({color:'#ded1bc'});
  const wood = new THREE.MeshStandardMaterial({color:'#603d28', roughness:.86});
  const trim = new THREE.MeshStandardMaterial({color:'#33261e'});
  const brass = new THREE.MeshStandardMaterial({color:'#a9783c', metalness:.32, roughness:.46});

  function box(width, height, depth, x, y, z, material, parent = scene) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width,height,depth), material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  box(8.4,.2,25,0,-.1,-4,wood);
  box(.25,4.7,25,-4.1,2.35,-4,wall);
  box(.25,4.7,25,4.1,2.35,-4,wall);
  box(8.4,4.7,.22,0,2.35,-16.4,wall);
  box(8.4,.2,25,0,4.7,-4,wall);
  [-3.9,3.9].forEach(x => box(.14,.24,25,x,.12,-4,trim));
  for (let x=-3.8;x<4;x+=.48) box(.012,.008,25,x,.004,-4,trim);
  scene.add(new THREE.HemisphereLight('#fff4db','#493b36',2));

  const loader = new THREE.TextureLoader();
  const exhibits = links.map((link,index) => {
    const side = index % 2 === 0 ? -1 : 1;
    const z = 5-index*4.2;
    const lamp = new THREE.PointLight('#ffebbd',16,9);
    lamp.position.set(side*2.5,3.9,z);
    scene.add(lamp);
    const assembly = new THREE.Group();
    assembly.position.set(side*3.94,2.18,z);
    assembly.rotation.y = -side*Math.PI/2;
    scene.add(assembly);
    box(2.56,2.74,.11,0,0,.04,trim,assembly);
    box(2.47,2.65,.07,0,0,.12,brass,assembly);
    box(2.32,2.50,.04,0,0,.17,wall,assembly);
    loader.load(link.dataset.image, loaded => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      const ratio = loaded.image.width / loaded.image.height;
      const width = Math.min(2.24,2.42*ratio);
      const height = width/ratio;
      const picture = new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map:loaded}));
      picture.position.z=.20;
      assembly.add(picture);
      render();
    },undefined,()=>{});
    return {position:new THREE.Vector3(-side*.9,1.9,z+1.15),target:new THREE.Vector3(side*3.9,2.16,z)};
  });

  const target = new THREE.Vector3();
  let selected = 0;
  let animation;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const current = document.querySelector('.room-current');

  function render() {
    camera.lookAt(target);
    renderer.render(scene,camera);
  }
  function select(index, animate = true) {
    selected = (index + exhibits.length) % exhibits.length;
    const exhibit = exhibits[selected];
    links.forEach((link,i) => link.setAttribute('aria-current',String(i===selected)));
    current.href = links[selected].href;
    current.textContent = 'View ' + links[selected].textContent;
    cancelAnimationFrame(animation);
    if (!animate || motion.matches) {
      camera.position.copy(exhibit.position);
      target.copy(exhibit.target);
      render();
      return;
    }
    const from = camera.position.clone();
    const fromTarget = target.clone();
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now-start)/650,1);
      const easing = progress*progress*(3-2*progress);
      camera.position.lerpVectors(from,exhibit.position,easing);
      target.lerpVectors(fromTarget,exhibit.target,easing);
      render();
      if (progress < 1) animation = requestAnimationFrame(step);
    }
    animation = requestAnimationFrame(step);
  }

  function resize() {
    const {clientWidth:width,clientHeight:height} = stage;
    if (!width || !height) return;
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.fov=width/height < 1 ? 61 : 52;
    camera.updateProjectionMatrix();
    render();
  }

  stage.append(renderer.domElement);
  stage.hidden=false;
  toolbar.hidden=false;
  select(0,false);
  resize();
  new ResizeObserver(resize).observe(stage);
  document.querySelector('.room-previous').addEventListener('click',()=>select(selected-1));
  document.querySelector('.room-next').addEventListener('click',()=>select(selected+1));
  toolbar.addEventListener('keydown',event=>{
    if (event.key!=='ArrowLeft' && event.key!=='ArrowRight') return;
    event.preventDefault();
    select(selected+(event.key==='ArrowLeft'?-1:1));
  });
  let startX;
  stage.addEventListener('pointerdown',event=>{startX=event.clientX});
  stage.addEventListener('pointerup',event=>{
    const delta=event.clientX-startX;
    if(Math.abs(delta)>45)select(selected+(delta<0?1:-1));
    startX=undefined;
  });
}

mountRoom().catch(() => {
  stage.hidden=true;
  toolbar.hidden=true;
});

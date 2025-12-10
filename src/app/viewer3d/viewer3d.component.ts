import { AfterViewInit, Component } from '@angular/core';
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color,
  AmbientLight, Raycaster, Vector2,
  Vector3
} from 'three';
import { GLTFLoader } from 'three-stdlib';
import { OrbitControls } from 'three-stdlib';
import { Box3 } from "three";

@Component({
  selector: 'app-viewer3d',
  templateUrl: './viewer3d.component.html',
  styleUrls: ['./viewer3d.component.scss']
})
export class Viewer3dComponent implements AfterViewInit {
  private scene = new Scene();
  private camera!: PerspectiveCamera;
  private renderer!: WebGLRenderer;
  private raycaster = new Raycaster();
  private mouse = new Vector2();
  private controls!: OrbitControls;
  private colorIndicatorsContainer!: HTMLElement;
  private paintableMeshes: any[] = [];
  selectedMesh: any = null;


  ngAfterViewInit() {
    this.initScene();
    this.loadModel();
    this.animate();
  }

  initScene() {
    this.camera = new PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 2, 4);

    this.renderer = new WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth/1.5, window.innerHeight/1.5);;
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = false;     // optional
    this.controls.enableZoom = true;     // optional
    const container = document.getElementById("three-canvas")!;
    container.appendChild(this.renderer.domElement);
    this.colorIndicatorsContainer = document.getElementById("color-indicators")!;
    this.scene.background = new Color(0xeeeeee);
    this.scene.add(new AmbientLight(0xffffff, 1));
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.colorIndicatorsContainer.style.width = rect.width + "px";
    this.colorIndicatorsContainer.style.height = rect.height + "px"

    window.addEventListener("pointerdown", (event) => this.onPointerDown(event));
  }

loadModel() {
  const loader = new GLTFLoader();
  loader.load('assets/models/candle.glb', (gltf) => {

    gltf.scene.scale.set(2, 2, 2);
    this.scene.add(gltf.scene);

    // find paintable meshes
    gltf.scene.traverse((obj: any) => {
      if (obj.isMesh && obj.material && obj.material.color) {
        this.paintableMeshes.push(obj);
        console.log(this.paintableMeshes, 'paintable meshes');
        
        this.createColorPickerForMesh(obj);
      }
    });
  });
}

createColorPickerForMesh(mesh: any) {
  console.log('enters create color picker');
  
  const input = document.createElement("input");
  input.type = "color";
  input.value = mesh.material.color.getStyle();
  input.style.position = "absolute";
  input.style.transform = "translate(-50%, -50%)";
  input.style.width = "25px";
  input.style.height = "25px";
  input.style.border = "none";
  input.style.pointerEvents = "auto";

  input.addEventListener("input", () => {
    mesh.material.color.set(input.value);
  });

  this.colorIndicatorsContainer.appendChild(input);
  (mesh as any)._colorPicker = input;
}


  onPointerDown(event: MouseEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);

    if (intersects.length > 0) {
      this.selectedMesh = intersects[0].object;
      console.log("Selected:", this.selectedMesh.name);
    }
  }

  paintSelected(event:Event) {    
    const input = event.target as HTMLInputElement;
    const color = input.value;
    console.log(this.selectedMesh, this.selectedMesh.material);
    
    if (this.selectedMesh && this.selectedMesh.material) {      
      this.selectedMesh.material.color.set(color);
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update(); // important
    this.updatePickerPositions();
    this.renderer.render(this.scene, this.camera);
  }

updatePickerPositions() {
  const rect = this.renderer.domElement.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;

  const box = new Box3();
  const center = new Vector3();

  this.paintableMeshes.forEach(mesh => {
    const picker = mesh._colorPicker as HTMLInputElement;
    if (!picker) return;

    // get bounding box center
    box.setFromObject(mesh);
    box.getCenter(center);
    // console.log(mesh.name, box.isEmpty());

    // project to screen
    center.project(this.camera);

    const x = (center.x + 1) * 0.5 * width;
    const y = (1 - center.y) * 0.5 * height;

    picker.style.left = `${x}px`;
    picker.style.top = `${y}px`;
  });
}

}

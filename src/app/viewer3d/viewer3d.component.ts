import { AfterViewInit, Component } from '@angular/core';
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color,
  AmbientLight, Raycaster, Vector2
} from 'three';

import { GLTFLoader } from 'three-stdlib';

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
    this.renderer.setSize(window.innerWidth/1.5, window.innerHeight/1.5);
    document.body.appendChild(this.renderer.domElement);

    this.scene.background = new Color(0xeeeeee);
    this.scene.add(new AmbientLight(0xffffff, 1));

    window.addEventListener("pointerdown", (event) => this.onPointerDown(event));
  }

  loadModel() {
    const loader = new GLTFLoader();
    loader.load('assets/models/candle.glb', (gltf) => {
      this.scene.add(gltf.scene);
    });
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
    this.renderer.render(this.scene, this.camera);
  }
}

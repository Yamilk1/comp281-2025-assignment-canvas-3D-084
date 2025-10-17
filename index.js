import * as THREE from 'three'; // three จากที่กำหนดใน importmap
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import Stats from 'three/addons/libs/stats.module.js';
import { M3D, createLabel2D, FPS } from './utils-module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

document.addEventListener("DOMContentLoaded", main);

function main() {
	// ใช้ M3D ที่นำเข้ามา
	document.body.appendChild(M3D.renderer.domElement);
	document.body.appendChild(M3D.cssRenderer.domElement);

	M3D.renderer.setClearColor(0x333333); // กำหนดสีพื้นหลังของ renderer (canvas)
	M3D.renderer.setPixelRatio(window.devicePixelRatio); // ปรับความละเอียดของ renderer ให้เหมาะสมกับหน้าจอ
	M3D.renderer.shadowMap.enabled = true; // เปิดใช้งาน shadow map
	M3D.renderer.shadowMap.type = THREE.PCFSoftShadowMap; // กำหนดประเภทของ shadow map
	M3D.renderer.physicallyCorrectLights = true; // เปิดใช้งานการคำนวณแสงแบบฟิสิกส์
	M3D.renderer.outputEncoding = THREE.sRGBEncoding; // กำหนดการเข้ารหัสสีของ renderer
	M3D.renderer.setAnimationLoop(animate); // ตั้งค่า animation loop

	// Prepaire objects here
	// TODO: วาดฉากทิวทัศน์ 3D ด้วย Three.js
	// ต้องมีครบ 6 อย่าง: ภูเขา, พระอาทิตย์, ท้องนา, ต้นไม้, บ้าน/กระท่อม, แม่น้ำ
	// องค์ประกอบอื่น ๆ เพิ่มเติมได้ตามต้องการ (เช่น ท้องฟ้า, ก้อนเมฆ ฯลฯ)
	//สร้างพื้น
	const planegeo = new THREE.PlaneGeometry(10, 10); // กำหนดขนาดของพื้น
	const planemat = new THREE.MeshStandardMaterial({ color: 0x228822  , side: THREE.DoubleSide}); //กำหนดสีขิองพื้น
	const plane = new THREE.Mesh(planegeo, planemat); // โยนตัวแปร
	plane.rotation.x = -Math.PI / 2;
	plane.receiveShadow = true; //ให้พื้นรับเงา
	M3D.scene.add(plane);

	const ambientLight = new THREE.AmbientLight(0xffffff, 5); // แสงรอบทิศทาง
	M3D.scene.add(ambientLight);


	//สร้างฟังก์ชันเพิ่มโมเดล
	function addmodel(url, scale, pos, roty=0) {
		// โหลดโมเดล GLTF
		const loader = new GLTFLoader();
		loader.load(
			url,
			function (gltf) {
				const model = gltf.scene;
				model.scale.set(...scale);
				model.position.set(...pos);
				model.rotation.y = roty;
				model.traverse(function (node) {
					if (node.isMesh) {
						node.castShadow = true; // ให้โมเดลสามารถสร้างเงาได้
						node.receiveShadow = true; // ให้โมเดลสามารถรับเงาได้
					} 
				});
				model.castShadow = true;
				M3D.scene.add(model);	
				
			},
		);
	} 

	//เรียกใช่ฟังชั่นเพิ่มโมเดล
	addmodel('model/HU.glb', [0.5,0.5,0.5], [0,0,0]) // บ้าน/กระท่อม 
	addmodel('model/tree.glb', [0.02,0.02,0.02], [-2,0,0]) // ต้นไม้
	addmodel('model/tree.glb', [0.02,0.02,0.02], [2,0,0]) // ต้นไม้
	// Statsa
	//ภูเขา

	//สร้างกลุ่มภูเขาและพระอาทิตย์
	const grop = new THREE.Group();

	//ภูเขา 1
	const mountainGeo = new THREE.ConeGeometry(3, 4, 8);
	const mountainMat = new THREE.MeshStandardMaterial({ color: 0x8ba011 });
	const mountain1 = new THREE.Mesh(mountainGeo, mountainMat);
	mountain1.position.set(-2.75, 2, -4);
	mountain1.rotation.y = Math.PI / 4;
	mountain1.castShadow = true;
	mountain1.receiveShadow = true;
	M3D.scene.add(mountain1);

	//ภูเขา 2
	const moquntain2 = new THREE.Mesh(mountainGeo, mountainMat);
	moquntain2.position.set(2.5, 2, -3);
	moquntain2.rotation.y = Math.PI / 4;
	moquntain2.castShadow = true;
	moquntain2.receiveShadow = true;
	moquntain2.add(grop);
	M3D.scene.add(moquntain2);
	
	//ท้องนา
	const fieldGeo = new THREE.PlaneGeometry(1, 1);
	const fieldMat = new THREE.MeshStandardMaterial({ color: 0x89350f, side: THREE.DoubleSide });
	const field = new THREE.Mesh(fieldGeo, fieldMat);	
	field.rotation.x = -Math.PI / 2;
	field.position.set(3.5, 0.01, 1);
	M3D.scene.add(field)

	//สวนแตงโม
	//พื้นที่ปลูกแตงโม
	const vegGeo = new THREE.PlaneGeometry(0.5, 0.5);
	const vegMat = new THREE.MeshStandardMaterial({ color: 0x0f610f, side: THREE.DoubleSide });
	const veg1 = new THREE.Mesh(vegGeo, vegMat);	
	veg1.rotation.x = -Math.PI / 2;
	veg1.position.set(3.5, 0.02, 1);
	M3D.scene.add(veg1)
	//ต้นแตงโม
	const boxP = new THREE.BoxGeometry(0.25, 0.2, 0.25);
	const boxM = new THREE.MeshStandardMaterial({ color: 0xb4f478 });
	const box = new THREE.Mesh(boxP, boxM);
	box.position.set(3.5, 0.1, 1);
	M3D.scene.add(box);
	//ก้านแตงโม
	const box2 = new THREE.BoxGeometry(0.1, 0.05, 0.1);
	const box2M = new THREE.MeshStandardMaterial({ color: 0x5c6216});
	const box22 = new THREE.Mesh(box2, box2M);
	box22.position.set(3.5, 0.2, 1);
	M3D.scene.add(box22);

	//เเสงของพระอาทิตย์
	const dirc = new THREE.DirectionalLight(0xffffff, 3);
	dirc.position.set(5, 8, -5);
	dirc.castShadow = true;
	grop.add(dirc); //เพิ่มเเสงไปในกลุ่ม

	// พระอาทิตย์
	const sunGeo = new THREE.SphereGeometry(1, 32, 32);
	const sunMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
	const sun = new THREE.Mesh(sunGeo, sunMat);
	sun.position.set(5, 8, -5);
	grop.add(sun);

	//สร้างแม่น้ำ
	const riverGeo = new THREE.PlaneGeometry(2, 10);
	const riverMat = new THREE.MeshStandardMaterial({ color: 0x2244ff, side: THREE.DoubleSide });
	const river = new THREE.Mesh(riverGeo, riverMat);	
	river.rotation.x = -Math.PI / 2;
	river.rotation.z = Math.PI/2;
	river.position.set(0, 0.01, 3);
	M3D.scene.add(river);



	const stats = new Stats(); // สร้าง Stats เพื่อตรวจสอบประสิทธิภาพ
	document.body.appendChild(stats.dom); // เพิ่ม Stats ลงใน body ของ HTML


	// GUI
	const gui = new GUI(); // สร้าง GUI สำหรับปรับแต่งค่าต่างๆ 

	//สร้างนาฬิกา
	const clock = new THREE.Clock(); // สร้างนาฬิกาเพื่อติดตามเวลา
	function animate() {

		// UPDATE time
		const detatime = clock.getDelta(); // เวลาที่ผ่านไปตั้งแต่เฟรมล่าสุด
		grop.rotation.z += (Math.PI /4 ) * detatime; // หมุนกลุ่มภูเขาและพระอาทิตย์
		M3D.controls.update(); // อัปเดต controls
		stats.update(); // อัปเดต Stats
		//FPS.update(); // อัปเดต FPS

		// UPDATE state of objects here
		// TODO: อัปเดตสถานะของวัตถุต่างๆ ที่ต้องการในแต่ละเฟรม (เช่น การเคลื่อนที่, การหมุน ฯลฯ)


		// RENDER scene and camera
		M3D.renderer.render(M3D.scene, M3D.camera); // เรนเดอร์ฉาก
		M3D.cssRenderer.render(M3D.scene, M3D.camera); // เรนเดอร์ CSS2DRenderer
		console.log(`FPS: ${FPS.fps}`); // แสดงค่า FPS ในคอนโซล
	}
}
import * as THREE from 'three'
import GUI from 'lil-gui'

import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import gsap from 'gsap'

gsap.registerPlugin(ScrollToPlugin)

import _CustomBounce from 'gsap/CustomBounce'

/**
 * Debug
 */
const gui = new GUI( { 
    width: 300,
})

gui.hide()

const parameters = {
    c1: "#0f0f1b",
    c2: "#  ",
    c3: "#c6b7be",
    c4: "#fafbf6",
    materialColor: "#ffffff",

    particleCount: 20000,
    particleArea: 70,
    particleSize: 0.3,

    rotationSpeed: 0.3,

    cubesCount: 100,
    cubesArea: 100,
    cubesScale: 7,

    objectsDistance: 11,

    cameraFOV: 100,
    cameraZ: 5,
    shapesScale: 2.4,
    shapesDistance: 4,

    parallaxScale: 3,

}

gui.add(parameters, "particleCount", 1000, 100000, 1000).onChange(() => {
    generateParticles()
})
gui.add(parameters, "particleArea", 1, 200, 0.1).onChange( () => {
    generateParticles()
})

gui.add(parameters, "rotationSpeed", 0, 10, 0.001)
/**
 * Textures
 */

const textureLoader = new THREE.TextureLoader()

const gradientTexture = textureLoader.load("/textures/gradients/3.jpg")
gradientTexture.magFilter = THREE.NearestFilter

const particleTexture = textureLoader.load("/textures/particles/2.png")

/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Objects
 */

const sceneGroup = new THREE.Group()
// sceneGroup.visible = false

const objectMaterial = new THREE.MeshToonMaterial({
    color: parameters.c4,
    wireframe: true,
    gradientMap: gradientTexture,
    transparent: true,
    opacity: 0.7
})

const torusGeometry = new THREE.TorusGeometry(1, 0.4, 16, 60)

const mesh1 = new THREE.Mesh(
    torusGeometry,
    objectMaterial
)

const mesh2 = new THREE.Mesh(
    torusGeometry,
    objectMaterial
)


const mesh3 = new THREE.Mesh(
    torusGeometry,
    objectMaterial
)

mesh1.position.y = -parameters.objectsDistance * 0
mesh2.position.y = -parameters.objectsDistance * 1
mesh3.position.y = -parameters.objectsDistance * 2

mesh1.position.x = parameters.shapesDistance * 1.3
mesh2.position.x = parameters.shapesDistance * 0.7
mesh3.position.x = parameters.shapesDistance * 0.5

const sectionMeshes = [ mesh1, mesh2, mesh3 ]

for(const mesh of sectionMeshes){
    mesh.scale.set(parameters.shapesScale, parameters.shapesScale, parameters.shapesScale)
}

// Particles
const particleGroup = new THREE.Group()

let geometry = null
let material = null
let points = null

const generateParticles = () => {
    if (points !== null){
        points.geometry.dispose()
        points.material.dispose()
        particleGroup.remove(points)
        console.log("REMOVE POINTS")
    }

    geometry = new THREE.BufferGeometry()

    const positions = new Float32Array(parameters.particleCount * 3)
    
    for(let i = 0; i < parameters.particleCount * 3; i++){
        positions[i] = (Math.random() * 2 - 1) * parameters.particleArea
    }

    geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
    )

    material = new THREE.PointsMaterial({
        size: parameters.particleSize,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        alphaTest: 0.001,
        transparent: true,
        alphaMap: particleTexture,
        color: parameters.c3,
        sizeAttenuation: true,
    })

    points = new THREE.Points(
        geometry,
        material
    )

    particleGroup.add(points)
    scene.add(particleGroup)
}

generateParticles()

const cubeGeometry = new THREE.BoxGeometry(1, 1, 1, 1, 1, 1)

const generateCubes = () => {
    for(let i = 0; i < parameters.cubesCount; i++){
        const mesh = new THREE.Mesh(
            cubeGeometry,
            objectMaterial
        )

        mesh.position.x = (Math.random() * 2 - 1) * parameters.cubesArea
        mesh.position.y = (Math.random() * 2 - 1) * parameters.cubesArea
        mesh.position.z = (Math.random() * 2 - 1) * parameters.cubesArea

        mesh.rotation.x = (Math.random() * 2 - 1) * Math.PI
        mesh.rotation.y = (Math.random() * 2 - 1) * Math.PI

        const randomScale = (Math.random() * 2 - 1) * parameters.cubesScale
        mesh.scale.set(randomScale, randomScale, randomScale)

        particleGroup.add(mesh)
    }
}

generateCubes()

const directionalLight = new THREE.DirectionalLight("#ffffff", 3)
directionalLight.position.set(1,1,1)
scene.add(directionalLight)

sceneGroup.add(mesh1, mesh2, mesh3)
scene.add(sceneGroup)

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
const cameraGroup = new THREE.Group()
scene.add(cameraGroup)

// Base camera
const camera = new THREE.PerspectiveCamera(parameters.cameraFOV, sizes.width / sizes.height, 0.1, 150)
camera.position.z = parameters.cameraZ
camera.position.set(-2, 0, parameters.cameraZ)

cameraGroup.add(camera)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setClearColor(parameters.c1)

/**
 * Scroll
 */
let scrollY = window.scrollY

// let currentSection = 0
// const defaultRotationSpeed = 0.3

window.addEventListener("scroll", () => {
    scrollY = window.scrollY

    const newSection = Math.round(scrollY / sizes.height)

    /**
     * Animating on scroll
     */
    
    // if(newSection != currentSection) {

    //     gsap.killTweensOf(parameters)

    //     currentSection = newSection

    //     const tl = gsap.timeline()

    //     tl.to(parameters, {
    //         duration: animationDuration,
    //         ease: "power2.inOut",
    //         rotationSpeed: defaultRotationSpeed + 3
    //     })

    //     tl.to(parameters, {
    //         duration: 1,
    //         ease: "power2.inOut",
    //         rotationSpeed: defaultRotationSpeed
    //     })
    // }
})

const animationDuration = 3
const defaultRotationSpeed = 0.3

const spinShapes = () => {
    gsap.killTweensOf(parameters)

    const tl = gsap.timeline()

    tl.to(parameters, {
        duration: animationDuration / 2,
        ease: "power2.in",
        rotationSpeed: defaultRotationSpeed + 3
    })

    tl.to(parameters, {
        duration: animationDuration / 2,
        ease: "power2.out",
        rotationSpeed: defaultRotationSpeed
    })
}

const animationEase = "power4.out"

const moveToSection = (section) => {
    const targetSection = document.getElementById(section)
    if (!targetSection) return

    const targetScrollY = section * sizes.height

    spinShapes()

    gsap.to(window, {
        duration: animationDuration,
        scrollTo: {
            y: targetScrollY,
            autoKill: false,
        },
        ease: animationEase,
        onStart: () => {
            
        }
    })

    gsap.to(camera.position, {
        duration: animationDuration,
        ease: animationEase,
        y: targetScrollY,
        autoKill: false,
        onStart: () => {

        }
    })

    gsap.to(camera.rotation, {
        duration: animationDuration,
        ease: animationEase,
        z: Math.PI * section * 0.5, 
    })
}
const setupNavigation = () => {
    // Select all buttons with the class 'nav-btn'
    const navButtons = document.querySelectorAll('.nav-btn')
    
    // Add click listener to each button
    navButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            // Get the section ID from the data attribute
            const sectionId = event.currentTarget.dataset.section
            moveToSection(sectionId)
        })
    })
}

document.addEventListener('DOMContentLoaded', setupNavigation)


/** 
 * Cursor
 */
const cursor = {
    x: 0,
    y: 0
}

window.addEventListener("mousemove", (event) => {
    cursor.x = (event.clientX / sizes.width) - 0.5
    cursor.y = (event.clientY / sizes.height) - 0.5
})

/**
 * Animate
 */
const clock = new THREE.Clock()
let previousTime = 0

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - previousTime // around 0.016
    previousTime = elapsedTime

    // animate objects
    for(const mesh of sectionMeshes) {
        mesh.rotation.y += deltaTime * 0.8 * parameters.rotationSpeed
        mesh.rotation.x += deltaTime * 1.5 * parameters.rotationSpeed
    }

    // camera
    camera.position.y = (-scrollY / sizes.height) * parameters.objectsDistance    
    
    const parallaxX = cursor.x * parameters.parallaxScale
    const parallaxY = -cursor.y * parameters.parallaxScale


    cameraGroup.position.x += (parallaxX - cameraGroup.position.x) * 3 * deltaTime
    cameraGroup.position.y += (parallaxY - cameraGroup.position.y) * 3 * deltaTime

    particleGroup.rotation.y += deltaTime * parameters.rotationSpeed
    particleGroup.rotation.z += -deltaTime * 0.7 * parameters.rotationSpeed


    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()
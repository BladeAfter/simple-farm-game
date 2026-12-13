import * as T from 'three'
// A world-aligned orthographic map can be reused across camera pans and zooms.
export function reflection(
  scene: T.Scene,
  land: T.Mesh,
  water: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>,
) {
  const rt = new T.WebGLRenderTarget(512, 512)
  const mirror = new T.OrthographicCamera(-31, 31, 31, -31, 0.1, 130)
  const matrix = new T.Matrix4()
  const uniforms = water.material.uniforms
  uniforms.reflection = { value: rt.texture }
  uniforms.reflectedView = { value: matrix }
  let previous = Infinity,
    updated = -100
  return (
    renderer: T.WebGLRenderer,
    yaw: number,
    pitch: number,
    time: number,
  ) => {
    if (Math.abs(yaw - previous) < 0.003 || time - updated < 0.16) return
    mirror.position.setFromSphericalCoords(65, Math.PI / 2 + pitch, yaw)
    mirror.position.y += water.position.y
    mirror.lookAt(0, water.position.y, 0)
    mirror.updateMatrixWorld()
    matrix.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    land.visible = water.visible = false
    const background = scene.background
    scene.background = new T.Color('#95e3f8')
    renderer.setRenderTarget(rt)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(null)
    scene.background = background
    land.visible = water.visible = true
    previous = yaw
    updated = time
  }
}

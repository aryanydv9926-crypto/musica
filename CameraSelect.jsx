import { useStudio } from './StudioContext.jsx'

export default function CameraSelect() {
  const { camera } = useStudio()
  if (camera.devices.length < 2) return null

  return (
    <label className="camera-select">
      <span>Camera</span>
      <select value={camera.deviceId} onChange={(e) => camera.selectDevice(e.target.value)}>
        {camera.devices.map((device, i) => (
          <option key={device.deviceId} value={device.deviceId}>
            {device.label || `Camera ${i + 1}`}
          </option>
        ))}
      </select>
    </label>
  )
}

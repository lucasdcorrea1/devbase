export default function TitleBar() {
  return (
    <div className="titlebar">
      <button className="light close"   onClick={() => window.devbase.close()}    title="Fechar" />
      <button className="light minimize" onClick={() => window.devbase.minimize()} title="Minimizar" />
      <button className="light maximize" onClick={() => window.devbase.maximize()} title="Maximizar" />
      <span className="titlebar-label">DevBase</span>
    </div>
  )
}

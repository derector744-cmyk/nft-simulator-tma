export function Avatar({ size = 112, online = true, src = "/img/avatar.png" }) {
  return (
    <div className="avatar" style={{ "--avatar-size": `${size}px` }}>
      <span className="avatar-halo" aria-hidden="true" />
      <span className="avatar-ring" aria-hidden="true" />
      <img className="avatar-img" src={src} alt="Аватар профиля" />
      {online ? <span className="avatar-online" title="онлайн" /> : null}
    </div>
  );
}

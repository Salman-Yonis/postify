export default function AdminLayout({ sidebar, tabs, children }) {
  return (
    <div className="dash">
      <aside className="dash-sidebar">{sidebar}</aside>
      <div className="dash-main">
        <div className="dash-tabs" role="tablist">
          {tabs}
        </div>
        <div className="dash-content">{children}</div>
      </div>
    </div>
  );
}

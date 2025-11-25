import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Layout() {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useAuth();

    function handleLogout() {
        logout();
        navigate('/login');
    }

    return (
        <div className="flex min-h-screen bg-gray-50">
            <aside className="w-64 bg-white border-r border-gray-200 p-5 fixed h-screen overflow-y-auto no-print">
                <h1 className="text-2xl font-bold text-primary mb-8">TailorFlow</h1>

                <nav>
                    <Link
                        to="/"
                        className={`block px-3 py-2.5 rounded-md mb-1 transition-colors ${location.pathname === '/'
                            ? 'bg-primary text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        📊 Dashboard
                    </Link>
                    <Link
                        to="/customers"
                        className={`block px-3 py-2.5 rounded-md mb-1 transition-colors ${location.pathname.startsWith('/customers')
                            ? 'bg-primary text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        👥 Customers
                    </Link>
                    <Link
                        to="/orders"
                        className={`block px-3 py-2.5 rounded-md mb-1 transition-colors ${location.pathname.startsWith('/orders')
                            ? 'bg-primary text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        📦 Orders
                    </Link>
                    <Link
                        to="/settings"
                        className={`block px-3 py-2.5 rounded-md mb-1 transition-colors ${location.pathname === '/settings'
                            ? 'bg-primary text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        ⚙️ Settings
                    </Link>
                </nav>

                <div className="mt-8 pt-8 border-t border-gray-200">
                    <button
                        onClick={handleLogout}
                        className="w-full px-3 py-2.5 text-red-600 hover:bg-red-50 rounded-md transition-colors text-left"
                    >
                        🚪 Logout
                    </button>
                </div>
            </aside>

            <main className="flex-1 ml-64 p-8">
                <Outlet />
            </main>
        </div>
    );
}

export default Layout;

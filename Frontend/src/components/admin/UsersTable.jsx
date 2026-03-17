// src/components/admin/UsersTable.jsx
import React, { useState, useEffect } from 'react';
import { useDarkMode } from '../../context/DarkModeContext';
import { AdminAPI } from '../../services/api';
import Swal from 'sweetalert2';
import './UsersTable.css';

export default function UsersTable() {
  const { isDarkMode } = useDarkMode();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  useEffect(() => {
    fetchUsers();
  }, [currentPage]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      console.log(`👥 [UsersTable] جلب المستخدمين - صفحة ${currentPage}...`);
      
      const response = await AdminAPI.getUsers(currentPage, 50);
      console.log('📦 [UsersTable] الاستجابة:', response);

      if (response?.success) {
        setUsers(response.users || []);
        setTotalPages(response.totalPages || 1);
        setTotalUsers(response.total || 0);
      } else {
        setUsers([]);
        Swal.fire({
          icon: 'warning',
          title: 'تنبيه',
          text: response?.message || 'حدث خطأ في تحميل المستخدمين',
          confirmButtonColor: '#d4af37',
        });
      }
    } catch (error) {
      console.error('❌ [UsersTable] خطأ في جلب المستخدمين:', error.message);
      
      Swal.fire({
        icon: 'error',
        title: 'خطأ في الاتصال',
        text: 'لا يمكن الاتصال بالسيرفر. تحقق من اتصالك بالإنترنت',
        confirmButtonColor: '#d4af37',
      });
      
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const result = await Swal.fire({
        title: '👑 تغيير الصلاحية',
        text: `هل أنت متأكد من تغيير صلاحية المستخدم؟`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#d4af37',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'نعم، تغيير',
        cancelButtonText: 'إلغاء',
      });

      if (result.isConfirmed) {
        const response = await AdminAPI.updateUserRole(userId, newRole);
        
        if (response?.success) {
          setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
          
          Swal.fire({
            icon: 'success',
            title: '✅ تم التحديث',
            text: 'تم تغيير صلاحية المستخدم بنجاح',
            timer: 1500,
            showConfirmButton: false,
          });
        }
      }
    } catch (error) {
      console.error('❌ [UsersTable] خطأ في تغيير الدور:', error.message);
      
      Swal.fire({
        icon: 'error',
        title: 'خطأ',
        text: 'فشل تغيير صلاحية المستخدم',
        confirmButtonColor: '#d4af37',
      });
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    const statusText = {
      active: 'نشط',
      inactive: 'غير نشط',
      banned: 'محظور'
    };

    try {
      const result = await Swal.fire({
        title: '🔄 تغيير الحالة',
        text: `هل أنت متأكد من تغيير حالة المستخدم إلى ${statusText[newStatus]}؟`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#d4af37',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'نعم، تغيير',
        cancelButtonText: 'إلغاء',
      });

      if (result.isConfirmed) {
        const response = await AdminAPI.updateUserStatus(userId, newStatus);
        
        if (response?.success) {
          setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus } : u));
          
          Swal.fire({
            icon: 'success',
            title: '✅ تم التحديث',
            text: 'تم تغيير حالة المستخدم بنجاح',
            timer: 1500,
            showConfirmButton: false,
          });
        }
      }
    } catch (error) {
      console.error('❌ [UsersTable] خطأ في تغيير الحالة:', error.message);
      
      Swal.fire({
        icon: 'error',
        title: 'خطأ',
        text: 'فشل تغيير حالة المستخدم',
        confirmButtonColor: '#d4af37',
      });
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    const result = await Swal.fire({
      title: '⚠️ تحذير',
      html: `هل أنت متأكد من حذف المستخدم <strong>${userName}</strong>؟`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
    });

    if (result.isConfirmed) {
      try {
        const response = await AdminAPI.deleteUser(userId);
        
        if (response?.success) {
          setUsers(prev => prev.filter(u => u.id !== userId));
          setTotalUsers(prev => prev - 1);
          
          Swal.fire({
            icon: 'success',
            title: '✅ تم الحذف',
            text: 'تم حذف المستخدم بنجاح',
            timer: 1500,
            showConfirmButton: false,
          });
        }
      } catch (error) {
        console.error('❌ [UsersTable] خطأ في حذف المستخدم:', error.message);
        
        Swal.fire({
          icon: 'error',
          title: 'خطأ',
          text: 'فشل حذف المستخدم',
          confirmButtonColor: '#d4af37',
        });
      }
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '—';
      return date.toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '—';
    }
  };

  // فلترة المستخدمين
  const filteredUsers = users.filter(user => {
    const matchesSearch = searchTerm === '' || (
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.includes(searchTerm)
    );
    
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // ترتيب المستخدمين
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const aVal = a[sortBy] || '';
    const bVal = b[sortBy] || '';
    
    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  // إحصائيات سريعة
  const stats = {
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    inactive: users.filter(u => u.status === 'inactive').length,
    banned: users.filter(u => u.status === 'banned').length,
    admins: users.filter(u => u.role === 'admin').length,
    moderators: users.filter(u => u.role === 'moderator').length,
    users: users.filter(u => u.role === 'user').length,
  };

  if (loading) {
    return (
      <div className={`users-loading ${isDarkMode ? 'dark' : ''}`}>
        <div className="spinner"></div>
        <p>جاري تحميل المستخدمين...</p>
      </div>
    );
  }

  return (
    <div className={`users-table-container ${isDarkMode ? 'dark' : ''}`}>
      <div className="users-header">
        <h2>👥 إدارة المستخدمين</h2>
        <button className="refresh-btn" onClick={fetchUsers}>
          🔄 تحديث
        </button>
      </div>

      <div className="quick-stats">
        <div className="stat-card total">
          <span className="stat-icon">👥</span>
          <div className="stat-info">
            <span className="stat-label">الإجمالي</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="stat-card active">
          <span className="stat-icon">✅</span>
          <div className="stat-info">
            <span className="stat-label">نشط</span>
            <span className="stat-value">{stats.active}</span>
          </div>
        </div>
        <div className="stat-card inactive">
          <span className="stat-icon">⏸️</span>
          <div className="stat-info">
            <span className="stat-label">غير نشط</span>
            <span className="stat-value">{stats.inactive}</span>
          </div>
        </div>
        <div className="stat-card banned">
          <span className="stat-icon">🚫</span>
          <div className="stat-info">
            <span className="stat-label">محظور</span>
            <span className="stat-value">{stats.banned}</span>
          </div>
        </div>
        <div className="stat-card admin">
          <span className="stat-icon">👑</span>
          <div className="stat-info">
            <span className="stat-label">مدير</span>
            <span className="stat-value">{stats.admins}</span>
          </div>
        </div>
        <div className="stat-card moderator">
          <span className="stat-icon">🛡️</span>
          <div className="stat-info">
            <span className="stat-label">مشرف</span>
            <span className="stat-value">{stats.moderators}</span>
          </div>
        </div>
      </div>

      <div className="table-tools">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 بحث بالاسم أو البريد أو الهاتف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filters">
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="all">جميع الأدوار</option>
            <option value="admin">مدير</option>
            <option value="moderator">مشرف</option>
            <option value="user">مستخدم</option>
          </select>

          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">جميع الحالات</option>
            <option value="active">نشط</option>
            <option value="inactive">غير نشط</option>
            <option value="banned">محظور</option>
          </select>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('id')}>#</th>
              <th onClick={() => handleSort('name')}>الاسم</th>
              <th onClick={() => handleSort('email')}>البريد</th>
              <th>الدور</th>
              <th>الحالة</th>
              <th onClick={() => handleSort('created_at')}>تاريخ الانضمام</th>
              <th onClick={() => handleSort('posts_count')}>المنشورات</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {sortedUsers.length === 0 ? (
              <tr>
                <td colSpan="8" className="no-data">لا يوجد مستخدمين</td>
              </tr>
            ) : (
              sortedUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>
                    <div className="user-cell">
                      {user.photo ? (
                        <img src={user.photo} alt={user.name} className="user-avatar" />
                      ) : (
                        <div className="avatar-placeholder">{user.name?.charAt(0)}</div>
                      )}
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email || '—'}</td>
                  <td>
                    <select
                      className={`role-select ${user.role}`}
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    >
                      <option value="user">مستخدم</option>
                      <option value="moderator">مشرف</option>
                      <option value="admin">مدير</option>
                    </select>
                  </td>
                  <td>
                    <select
                      className={`status-select ${user.status}`}
                      value={user.status}
                      onChange={(e) => handleStatusChange(user.id, e.target.value)}
                    >
                      <option value="active">نشط</option>
                      <option value="inactive">غير نشط</option>
                      <option value="banned">محظور</option>
                    </select>
                  </td>
                  <td>{formatDate(user.created_at)}</td>
                  <td>{user.posts_count || 0}</td>
                  <td className="actions-cell">
                    <button
                      className="delete-btn"
                      onClick={() => handleDeleteUser(user.id, user.name)}
                      title="حذف المستخدم"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <p>عرض {sortedUsers.length} من أصل {totalUsers} مستخدم</p>
      </div>

      {/* ✅ Pagination - إضافة هذا الجزء */}
      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            ← السابق
          </button>
          <span className="page-info">
            الصفحة {currentPage} من {totalPages}
          </span>
          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            التالي →
          </button>
        </div>
      )}
    </div>
  );
}
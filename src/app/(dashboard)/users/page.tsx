"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  KeyRound,
  Shield,
  Users,
  UserCheck,
  UserX,
  Eye,
  EyeOff,
  Building2,
  Link2,
  ShieldAlert,
} from "lucide-react";
import type { Role } from "@prisma/client";
import { withBasePath } from "@/config/base-path";
import type { Locale } from "@/config/site";
import { useI18n } from "@/i18n/client";
import { formatDate } from "@/lib/format";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  Modal,
  Select,
} from "@/components/ui/primitives";

interface OrgOption {
  id: string;
  code: string;
  nameLo: string;
  nameEn: string;
}

interface EmployeeOption {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  email: string | null;
  userId: string | null;
  organizationId: string;
  department: { name: string } | null;
}

interface UserRow {
  id: string;
  organizationId: string | null;
  name: string | null;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  organization: OrgOption | null;
  employee: {
    id: string;
    code: string;
    firstName: string;
    lastName: string;
    email: string | null;
    organizationId: string;
    department: { name: string } | null;
    position: { name: string } | null;
  } | null;
}

const copyByLocale: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    addUser: string;
    editUser: string;
    resetPasswordTitle: string;
    totalUsers: string;
    admins: string;
    managers: string;
    activeUsers: string;
    searchPlaceholder: string;
    allRoles: string;
    allOrgs: string;
    currentOrgOnly: string;
    colUser: string;
    colRole: string;
    colEmployee: string;
    colOrg: string;
    colStatus: string;
    colCreated: string;
    colActions: string;
    youBadge: string;
    notLinked: string;
    fieldName: string;
    fieldEmail: string;
    fieldPassword: string;
    fieldPasswordEditHint: string;
    fieldRole: string;
    fieldOrg: string;
    fieldEmployee: string;
    fieldEmployeeHint: string;
    fieldActive: string;
    newPassword: string;
    confirmPassword: string;
    passwordMismatch: string;
    passwordTooShort: string;
    resetPasswordSuccess: string;
    confirmDelete: string;
    noPermissionTitle: string;
    noPermissionDesc: string;
    itemsCount: string;
    saveFailed: string;
    resetBtn: string;
    toggleDeactivate: string;
    toggleActivate: string;
    resetPasswordTooltip: string;
    selectNone: string;
  }
> = {
  lo: {
    title: "ຈັດການຜູ້ໃຊ້ງານລະບົບ (User Management)",
    subtitle: "ສ້າງບັນຊີເຂົ້າສູ່ລະບົບ, ກຳນົດສິດ (Role), ຣີເຊັດລະຫັດຜ່ານ ແລະ ເຊື່ອມໂຍງກັບຂໍ້ມູນພະນັກງານ",
    addUser: "ເພີ່ມຜູ້ໃຊ້ໃໝ່",
    editUser: "ແກ້ໄຂຂໍ້ມູນຜູ້ໃຊ້",
    resetPasswordTitle: "ຣີເຊັດລະຫັດຜ່ານ",
    totalUsers: "ຜູ້ໃຊ້ທັງໝົດ",
    admins: "ຜູ້ບໍລິຫານ (ADMIN)",
    managers: "ຫົວໜ້າພະແນກ (MANAGER)",
    activeUsers: "ກຳລັງໃຊ້ງານ",
    searchPlaceholder: "ຄົ້ນຫາຊື່, ອີເມວ, ລະຫັດພະນັກງານ...",
    allRoles: "ທຸກສິດການໃຊ້ງານ",
    allOrgs: "ທຸກອົງກອນ",
    currentOrgOnly: "ສະເພາະອົງກອນປັດຈຸບັນ",
    colUser: "ຜູ້ໃຊ້ງານ / ອີເມວ",
    colRole: "ສິດ (Role)",
    colEmployee: "ພະນັກງານທີ່ເຊື່ອມໂຍງ",
    colOrg: "ອົງກອນ / ສາຂາ",
    colStatus: "ສະຖານະ",
    colCreated: "ວັນທີສ້າງ",
    colActions: "ຈັດການ",
    youBadge: "ທ່ານ",
    notLinked: "ຍັງບໍ່ໄດ້ເຊື່ອມໂຍງ",
    fieldName: "ຊື່-ນາມສະກຸນ",
    fieldEmail: "ອີເມວເຂົ້າສູ່ລະບົບ",
    fieldPassword: "ລະຫັດຜ່ານ",
    fieldPasswordEditHint: "ປະຫວ່າງໄວ້ຖ້າບໍ່ຕ້ອງການປ່ຽນລະຫັດຜ່ານ",
    fieldRole: "ສິດການໃຊ້ງານ (Role)",
    fieldOrg: "ອົງກອນ / ສາຂາ",
    fieldEmployee: "ເຊື່ອມໂຍງກັບພະນັກງານ (ທາງເລືອກ)",
    fieldEmployeeHint: "ເລືອກພະນັກງານເພື່ອໃຫ້ຜູ້ໃຊ້ນີ້ເບິ່ງຂໍ້ມູນການສະແກນ, ລາພັກ ແລະ ສະລິບເງິນເດືອນຂອງຕົນເອງໄດ້",
    fieldActive: "ເປີດໃຊ້ງານບັນຊີນີ້ (Active)",
    newPassword: "ລະຫັດຜ່ານໃໝ່ (ຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ)",
    confirmPassword: "ຢືນຢັນລະຫັດຜ່ານໃໝ່",
    passwordMismatch: "ລະຫັດຜ່ານທັງສອງຊ່ອງບໍ່ກົງກັນ",
    passwordTooShort: "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ",
    resetPasswordSuccess: "ປ່ຽນລະຫັດຜ່ານສຳເລັດແລ້ວ",
    confirmDelete: "ຢືນຢັນການລຶບບັນຊີຜູ້ໃຊ້ນີ້? (ຂໍ້ມູນພະນັກງານຈະບໍ່ຖືກລຶບ)",
    noPermissionTitle: "ບໍ່ມີສິດເຂົ້າເຖິງໜ້ານີ້",
    noPermissionDesc: "ສະເພາະຜູ້ບໍລິຫານລະບົບ (ADMIN) ເທົ່ານັ້ນທີ່ສາມາດຈັດການຜູ້ໃຊ້ງານໄດ້",
    itemsCount: "ລາຍການ",
    saveFailed: "ບັນທຶກບໍ່ສຳເລັດ",
    resetBtn: "ບັນທຶກລະຫັດຜ່ານໃໝ່",
    toggleDeactivate: "ປິດໃຊ້ງານ",
    toggleActivate: "ເປີດໃຊ້ງານ",
    resetPasswordTooltip: "ຣີເຊັດລະຫັດຜ່ານ",
    selectNone: "-- ບໍ່ເຊື່ອມໂຍງ --",
  },
  th: {
    title: "จัดการผู้ใช้งานระบบ (User Management)",
    subtitle: "สร้างบัญชีเข้าสู่ระบบ กำหนดสิทธิ์ (Role) รีเซ็ตรหัสผ่าน และเชื่อมโยงกับข้อมูลพนักงาน",
    addUser: "เพิ่มผู้ใช้ใหม่",
    editUser: "แก้ไขข้อมูลผู้ใช้",
    resetPasswordTitle: "รีเซ็ตรหัสผ่าน",
    totalUsers: "ผู้ใช้ทั้งหมด",
    admins: "ผู้ดูแลระบบ (ADMIN)",
    managers: "หัวหน้าแผนก (MANAGER)",
    activeUsers: "กำลังใช้งาน",
    searchPlaceholder: "ค้นหาชื่อ, อีเมล, รหัสพนักงาน...",
    allRoles: "ทุกสิทธิ์การใช้งาน",
    allOrgs: "ทุกองค์กร",
    currentOrgOnly: "เฉพาะองค์กรปัจจุบัน",
    colUser: "ผู้ใช้งาน / อีเมล",
    colRole: "สิทธิ์ (Role)",
    colEmployee: "พนักงานที่เชื่อมโยง",
    colOrg: "องค์กร / สาขา",
    colStatus: "สถานะ",
    colCreated: "วันที่สร้าง",
    colActions: "จัดการ",
    youBadge: "คุณ",
    notLinked: "ยังไม่เชื่อมโยง",
    fieldName: "ชื่อ-นามสกุล",
    fieldEmail: "อีเมลเข้าสู่ระบบ",
    fieldPassword: "รหัสผ่าน",
    fieldPasswordEditHint: "เว้นว่างไว้หากไม่ต้องการเปลี่ยนรหัสผ่าน",
    fieldRole: "สิทธิ์การใช้งาน (Role)",
    fieldOrg: "องค์กร / สาขา",
    fieldEmployee: "เชื่อมโยงกับพนักงาน (ไม่บังคับ)",
    fieldEmployeeHint: "เลือกพนักงานเพื่อให้ผู้ใช้นี้ดูข้อมูลการลงเวลา ลางาน และสลิปเงินเดือนของตนเองได้",
    fieldActive: "เปิดใช้งานบัญชีนี้ (Active)",
    newPassword: "รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)",
    confirmPassword: "ยืนยันรหัสผ่านใหม่",
    passwordMismatch: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
    passwordTooShort: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร",
    resetPasswordSuccess: "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว",
    confirmDelete: "ยืนยันการลบบัญชีผู้ใช้นี้? (ข้อมูลพนักงานจะไม่ถูกลบ)",
    noPermissionTitle: "ไม่มีสิทธิ์เข้าถึงหน้านี้",
    noPermissionDesc: "เฉพาะผู้ดูแลระบบ (ADMIN) เท่านั้นที่สามารถจัดการผู้ใช้งานได้",
    itemsCount: "รายการ",
    saveFailed: "บันทึกไม่สำเร็จ",
    resetBtn: "บันทึกรหัสผ่านใหม่",
    toggleDeactivate: "ปิดใช้งาน",
    toggleActivate: "เปิดใช้งาน",
    resetPasswordTooltip: "รีเซ็ตรหัสผ่าน",
    selectNone: "-- ไม่เชื่อมโยง --",
  },
  en: {
    title: "User Management",
    subtitle: "Create login accounts, assign roles, reset passwords, and link accounts to employees",
    addUser: "Add User",
    editUser: "Edit User",
    resetPasswordTitle: "Reset Password",
    totalUsers: "Total Users",
    admins: "Admins",
    managers: "Managers",
    activeUsers: "Active Accounts",
    searchPlaceholder: "Search name, email, employee code...",
    allRoles: "All Roles",
    allOrgs: "All Organizations",
    currentOrgOnly: "Current Org Only",
    colUser: "User / Email",
    colRole: "Role",
    colEmployee: "Linked Employee",
    colOrg: "Organization",
    colStatus: "Status",
    colCreated: "Created",
    colActions: "Actions",
    youBadge: "You",
    notLinked: "Not linked",
    fieldName: "Full Name",
    fieldEmail: "Login Email",
    fieldPassword: "Password",
    fieldPasswordEditHint: "Leave blank to keep current password",
    fieldRole: "Role",
    fieldOrg: "Organization / Branch",
    fieldEmployee: "Link to Employee (Optional)",
    fieldEmployeeHint: "Link an employee record so this user can view their own attendance, leave, and payslips",
    fieldActive: "Account Active",
    newPassword: "New Password (min 6 characters)",
    confirmPassword: "Confirm New Password",
    passwordMismatch: "Passwords do not match",
    passwordTooShort: "Password must be at least 6 characters",
    resetPasswordSuccess: "Password has been reset successfully",
    confirmDelete: "Delete this user account? (The linked employee record will not be deleted)",
    noPermissionTitle: "Access Denied",
    noPermissionDesc: "Only Administrators (ADMIN) can manage system users.",
    itemsCount: "records",
    saveFailed: "Failed to save",
    resetBtn: "Update Password",
    toggleDeactivate: "Deactivate",
    toggleActivate: "Activate",
    resetPasswordTooltip: "Reset Password",
    selectNone: "-- Not linked --",
  },
  zh: {
    title: "用户管理 (User Management)",
    subtitle: "创建登录账号、分配角色权限、重置密码并关联员工档案",
    addUser: "新增用户",
    editUser: "编辑用户",
    resetPasswordTitle: "重置密码",
    totalUsers: "用户总数",
    admins: "管理员 (ADMIN)",
    managers: "部门主管 (MANAGER)",
    activeUsers: "已启用",
    searchPlaceholder: "搜索姓名、邮箱、员工编号...",
    allRoles: "全部角色",
    allOrgs: "全部组织",
    currentOrgOnly: "仅当前组织",
    colUser: "用户 / 邮箱",
    colRole: "角色",
    colEmployee: "关联员工",
    colOrg: "组织 / 分支",
    colStatus: "状态",
    colCreated: "创建时间",
    colActions: "操作",
    youBadge: "当前",
    notLinked: "未关联",
    fieldName: "姓名",
    fieldEmail: "登录邮箱",
    fieldPassword: "密码",
    fieldPasswordEditHint: "留空则保持原密码不变",
    fieldRole: "角色权限",
    fieldOrg: "所属组织 / 分支",
    fieldEmployee: "关联员工 (可选)",
    fieldEmployeeHint: "关联员工档案后，该用户可查看个人考勤、请假与工资单",
    fieldActive: "启用此账号 (Active)",
    newPassword: "新密码 (至少 6 位)",
    confirmPassword: "确认新密码",
    passwordMismatch: "两次输入的密码不一致",
    passwordTooShort: "密码至少需要 6 个字符",
    resetPasswordSuccess: "密码重置成功",
    confirmDelete: "确认删除此用户账号？（不会删除关联的员工资料）",
    noPermissionTitle: "无权访问此页面",
    noPermissionDesc: "仅系统管理员 (ADMIN) 可管理系统用户。",
    itemsCount: "条记录",
    saveFailed: "保存失败",
    resetBtn: "保存新密码",
    toggleDeactivate: "停用",
    toggleActivate: "启用",
    resetPasswordTooltip: "重置密码",
    selectNone: "-- 不关联 --",
  },
};

interface UserFormState {
  name: string;
  email: string;
  password: string;
  role: Role;
  organizationId: string;
  employeeId: string;
  isActive: boolean;
}

export default function UsersPage() {
  const { locale, t } = useI18n();
  const c = copyByLocale[locale] ?? copyByLocale.lo;

  const [users, setUsers] = useState<UserRow[]>([]);
  const [organizations, setOrganizations] = useState<OrgOption[]>([]);
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [activeOrgId, setActiveOrgId] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");
  const [scope, setScope] = useState<"all" | "org">("all");
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Add/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState<UserFormState>({
    name: "",
    email: "",
    password: "",
    role: "EMPLOYEE",
    organizationId: "",
    employeeId: "",
    isActive: true,
  });

  // Reset Password Modal
  const [resetTarget, setResetTarget] = useState<UserRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetting, setResetting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(withBasePath(`/api/users?scope=${scope}`));
      if (res.status === 403 || res.status === 401) {
        setForbidden(true);
        return;
      }
      const json = await res.json();
      setUsers(Array.isArray(json.data) ? json.data : []);
      setOrganizations(Array.isArray(json.meta?.organizations) ? json.meta.organizations : []);
      setEmployees(Array.isArray(json.meta?.employees) ? json.meta.employees : []);
      setCurrentUserId(json.meta?.currentUserId ?? "");
      setActiveOrgId(json.meta?.activeOrgId ?? "");
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const roleLabel = (role: Role) =>
    role === "ADMIN"
      ? t("auth.roleAdmin")
      : role === "MANAGER"
        ? t("auth.roleManager")
        : t("auth.roleEmployee");

  const roleVariant = (role: Role): "accent" | "info" | "default" =>
    role === "ADMIN" ? "accent" : role === "MANAGER" ? "info" : "default";

  const stats = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter((u) => u.role === "ADMIN").length,
      managers: users.filter((u) => u.role === "MANAGER").length,
      active: users.filter((u) => u.isActive).length,
    };
  }, [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!q) return true;
      const haystack = [
        u.name ?? "",
        u.email,
        u.role,
        u.organization?.code ?? "",
        u.organization?.nameLo ?? "",
        u.organization?.nameEn ?? "",
        u.employee?.code ?? "",
        u.employee?.firstName ?? "",
        u.employee?.lastName ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [users, search, roleFilter]);

  const linkableEmployees = useMemo(() => {
    return employees.filter((e) => {
      const available = !e.userId || (editingId !== null && e.userId === editingId);
      if (!available) return false;
      if (form.organizationId && e.organizationId !== form.organizationId) {
        return editingId !== null && e.userId === editingId;
      }
      return true;
    });
  }, [employees, editingId, form.organizationId]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: "",
      email: "",
      password: "",
      role: "EMPLOYEE",
      organizationId: activeOrgId || organizations[0]?.id || "",
      employeeId: "",
      isActive: true,
    });
    setShowPassword(false);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (row: UserRow) => {
    setEditingId(row.id);
    setForm({
      name: row.name ?? "",
      email: row.email,
      password: "",
      role: row.role,
      organizationId: row.organizationId ?? activeOrgId ?? "",
      employeeId: row.employee?.id ?? "",
      isActive: row.isActive,
    });
    setShowPassword(false);
    setFormError("");
    setModalOpen(true);
  };

  const handleEmployeeSelect = (empId: string) => {
    const emp = employees.find((e) => e.id === empId);
    setForm((prev) => ({
      ...prev,
      employeeId: empId,
      name:
        !editingId && emp && !prev.name.trim()
          ? `${emp.firstName} ${emp.lastName}`.trim()
          : prev.name,
      email:
        !editingId && emp?.email && !prev.email.trim()
          ? emp.email
          : prev.email,
      organizationId: emp ? emp.organizationId : prev.organizationId,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const method = editingId ? "PUT" : "POST";
      const payload = editingId
        ? {
            id: editingId,
            name: form.name,
            email: form.email,
            password: form.password || undefined,
            role: form.role,
            organizationId: form.organizationId || null,
            employeeId: form.employeeId || null,
            isActive: form.isActive,
          }
        : {
            name: form.name,
            email: form.email,
            password: form.password,
            role: form.role,
            organizationId: form.organizationId || null,
            employeeId: form.employeeId || null,
            isActive: form.isActive,
          };

      const res = await fetch(withBasePath("/api/users"), {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error ?? c.saveFailed);
        return;
      }
      setModalOpen(false);
      setBanner(null);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (row: UserRow) => {
    setBanner(null);
    const res = await fetch(withBasePath("/api/users"), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_active",
        id: row.id,
        isActive: !row.isActive,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setBanner({ type: "error", text: json.error ?? c.saveFailed });
      return;
    }
    await loadData();
  };

  const openResetPassword = (row: UserRow) => {
    setResetTarget(row);
    setNewPassword("");
    setConfirmPassword("");
    setShowResetPassword(false);
    setResetError("");
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (newPassword.length < 6) {
      setResetError(c.passwordTooShort);
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError(c.passwordMismatch);
      return;
    }
    setResetting(true);
    setResetError("");
    try {
      const res = await fetch(withBasePath("/api/users"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_password",
          id: resetTarget.id,
          password: newPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setResetError(json.error ?? c.saveFailed);
        return;
      }
      setResetTarget(null);
      setBanner({ type: "success", text: `${c.resetPasswordSuccess} (${resetTarget.email})` });
    } finally {
      setResetting(false);
    }
  };

  const handleDelete = async (row: UserRow) => {
    if (!confirm(c.confirmDelete)) return;
    setBanner(null);
    const res = await fetch(withBasePath(`/api/users?id=${encodeURIComponent(row.id)}`), {
      method: "DELETE",
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setBanner({ type: "error", text: json.error ?? c.saveFailed });
      return;
    }
    await loadData();
  };

  if (forbidden) {
    return (
      <Card className="p-8 text-center max-w-md mx-auto mt-10">
        <ShieldAlert className="h-12 w-12 text-rose-500 mx-auto mb-3" />
        <h1 className="text-lg font-bold text-slate-900">{c.noPermissionTitle}</h1>
        <p className="text-sm text-slate-500 mt-1">{c.noPermissionDesc}</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1E3A8A]">{c.title}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{c.subtitle}</p>
        </div>
        <Button onClick={openAdd} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          {c.addUser}
        </Button>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          className={`flex items-center justify-between rounded-lg border px-4 py-2.5 text-xs font-medium ${
            banner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          <span>{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="ml-3 font-bold opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">{c.totalUsers}</p>
            <p className="text-xl font-bold text-slate-900">{stats.total}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">{c.admins}</p>
            <p className="text-xl font-bold text-slate-900">{stats.admins}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">{c.managers}</p>
            <p className="text-xl font-bold text-slate-900">{stats.managers}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">{c.activeUsers}</p>
            <p className="text-xl font-bold text-slate-900">{stats.active}</p>
          </div>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 bg-slate-50 px-3 sm:px-4 py-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center flex-1">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder={c.searchPlaceholder}
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as "ALL" | Role)}
              className="w-full sm:w-44"
            >
              <option value="ALL">{c.allRoles}</option>
              <option value="ADMIN">{t("auth.roleAdmin")} (ADMIN)</option>
              <option value="MANAGER">{t("auth.roleManager")} (MANAGER)</option>
              <option value="EMPLOYEE">{t("auth.roleEmployee")} (EMPLOYEE)</option>
            </Select>

            <Select
              value={scope}
              onChange={(e) => setScope(e.target.value as "all" | "org")}
              className="w-full sm:w-48"
            >
              <option value="all">{c.allOrgs}</option>
              <option value="org">{c.currentOrgOnly}</option>
            </Select>
          </div>

          <Badge variant="info" className="w-fit shrink-0">
            {filtered.length} {c.itemsCount}
          </Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#1E3A8A] text-white text-xs">
              <tr>
                <th className="border-r border-blue-800/40 px-4 py-2.5 font-semibold">{c.colUser}</th>
                <th className="border-r border-blue-800/40 px-4 py-2.5 font-semibold">{c.colRole}</th>
                <th className="border-r border-blue-800/40 px-4 py-2.5 font-semibold">{c.colEmployee}</th>
                <th className="border-r border-blue-800/40 px-4 py-2.5 font-semibold">{c.colOrg}</th>
                <th className="border-r border-blue-800/40 px-4 py-2.5 font-semibold">{c.colStatus}</th>
                <th className="border-r border-blue-800/40 px-4 py-2.5 font-semibold">{c.colCreated}</th>
                <th className="px-4 py-2.5 text-right font-semibold">{c.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    {t("common.loading")}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    {t("common.noData")}
                  </td>
                </tr>
              ) : (
                filtered.map((row, rIdx) => {
                  const isSelf = row.id === currentUserId;
                  return (
                    <tr
                      key={row.id}
                      className={
                        rIdx % 2 === 1
                          ? "bg-slate-50/70 hover:bg-blue-50/40"
                          : "bg-white hover:bg-blue-50/40"
                      }
                    >
                      <td className="border-r border-slate-100 px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-bold text-[#1E3A8A]">
                            {(row.name ?? row.email).slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-semibold text-slate-900 truncate">
                                {row.name || "-"}
                              </p>
                              {isSelf && (
                                <Badge variant="info" className="text-[10px] px-1.5 py-0">
                                  {c.youBadge}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 truncate">{row.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="border-r border-slate-100 px-4 py-2.5 whitespace-nowrap">
                        <Badge variant={roleVariant(row.role)}>{roleLabel(row.role)}</Badge>
                      </td>

                      <td className="border-r border-slate-100 px-4 py-2.5">
                        {row.employee ? (
                          <div className="text-xs">
                            <p className="font-medium text-slate-800 flex items-center gap-1">
                              <Link2 className="h-3 w-3 text-[#1E3A8A]" />
                              <span className="font-mono font-bold text-[#1E3A8A]">
                                {row.employee.code}
                              </span>
                              <span>
                                {row.employee.firstName} {row.employee.lastName}
                              </span>
                            </p>
                            {row.employee.department?.name && (
                              <p className="text-[11px] text-slate-500">
                                {row.employee.department.name}
                                {row.employee.position?.name ? ` · ${row.employee.position.name}` : ""}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">{c.notLinked}</span>
                        )}
                      </td>

                      <td className="border-r border-slate-100 px-4 py-2.5 text-xs">
                        {row.organization ? (
                          <div>
                            <p className="font-semibold text-slate-700">{row.organization.code}</p>
                            <p className="text-[11px] text-slate-500 truncate max-w-[180px]">
                              {row.organization.nameLo}
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      <td className="border-r border-slate-100 px-4 py-2.5 whitespace-nowrap">
                        <Badge variant={row.isActive ? "success" : "danger"}>
                          {row.isActive ? t("common.active") : t("common.inactive")}
                        </Badge>
                      </td>

                      <td className="border-r border-slate-100 px-4 py-2.5 text-xs font-mono text-slate-600 whitespace-nowrap">
                        {formatDate(row.createdAt)}
                      </td>

                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            title={t("common.edit")}
                            onClick={() => openEdit(row)}
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#1E3A8A]" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title={c.resetPasswordTooltip}
                            onClick={() => openResetPassword(row)}
                          >
                            <KeyRound className="h-3.5 w-3.5 text-[#D97706]" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isSelf}
                            title={row.isActive ? c.toggleDeactivate : c.toggleActivate}
                            onClick={() => handleToggleActive(row)}
                          >
                            {row.isActive ? (
                              <UserX className="h-3.5 w-3.5 text-slate-500" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isSelf}
                            title={t("common.delete")}
                            onClick={() => handleDelete(row)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add / Edit User Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? c.editUser : c.addUser}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>{c.fieldOrg}</Label>
              <Select
                value={form.organizationId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    organizationId: e.target.value,
                    employeeId:
                      prev.employeeId &&
                      employees.find((emp) => emp.id === prev.employeeId)?.organizationId !==
                        e.target.value
                        ? ""
                        : prev.employeeId,
                  }))
                }
              >
                <option value="">-- {c.allOrgs} --</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.code} — {org.nameLo}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label>{c.fieldRole} *</Label>
              <Select
                required
                value={form.role}
                disabled={editingId === currentUserId}
                onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
              >
                <option value="ADMIN">{t("auth.roleAdmin")} (ADMIN)</option>
                <option value="MANAGER">{t("auth.roleManager")} (MANAGER)</option>
                <option value="EMPLOYEE">{t("auth.roleEmployee")} (EMPLOYEE)</option>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <Label>{c.fieldEmployee}</Label>
              <Select
                value={form.employeeId}
                onChange={(e) => handleEmployeeSelect(e.target.value)}
              >
                <option value="">{c.selectNone}</option>
                {linkableEmployees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.code} — {emp.firstName} {emp.lastName}
                    {emp.department?.name ? ` (${emp.department.name})` : ""}
                  </option>
                ))}
              </Select>
              <p className="mt-1 text-[11px] text-slate-500">{c.fieldEmployeeHint}</p>
            </div>

            <div>
              <Label>{c.fieldName} *</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Somchai Vongsa"
              />
            </div>

            <div>
              <Label>{c.fieldEmail} *</Label>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="user@hrms.la"
              />
            </div>

            <div className="sm:col-span-2">
              <Label>
                {c.fieldPassword}
                {editingId ? "" : " *"}
              </Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  required={!editingId}
                  minLength={editingId ? undefined : 6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={editingId ? c.fieldPasswordEditHint : "••••••••"}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {editingId && (
                <p className="mt-1 text-[11px] text-slate-500">{c.fieldPasswordEditHint}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  disabled={editingId === currentUserId}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 accent-[#1E3A8A]"
                />
                {c.fieldActive}
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "..." : t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={c.resetPasswordTitle}
        maxWidth="max-w-md"
      >
        {resetTarget && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5 text-xs">
              <p className="font-semibold text-slate-900">{resetTarget.name || "-"}</p>
              <p className="text-slate-500">{resetTarget.email}</p>
            </div>

            {resetError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {resetError}
              </div>
            )}

            <div>
              <Label>{c.newPassword} *</Label>
              <div className="relative">
                <Input
                  type={showResetPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowResetPassword((v) => !v)}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showResetPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <Label>{c.confirmPassword} *</Label>
              <Input
                type={showResetPassword ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
              <Button variant="outline" onClick={() => setResetTarget(null)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" variant="accent" disabled={resetting}>
                <KeyRound className="h-3.5 w-3.5" />
                {resetting ? "..." : c.resetBtn}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

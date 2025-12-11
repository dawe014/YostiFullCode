// AdminProfile.tsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import {
  Form,
  Input,
  Button,
  message,
  Select,
  Card,
  Tabs,
  Avatar,
  Upload,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  CameraOutlined,
  DeleteOutlined,
  SaveOutlined,
  LockOutlined,
} from "@ant-design/icons";
import * as authService from "@/api/services/authService";
import { useAuthStore } from "@/store/useAuthStore"; // Import store

const URL = import.meta.env.VITE_URL || "http://localhost:5000";

const { Option } = Select;
const { TabPane } = Tabs;

interface ProfileData {
  fullName: string;
  companyName: string;
  country: string;
  phone: string;
  email: string;
  languagePreference: string;
  profileImage?: string;
}

interface PasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const AdminProfile: React.FC = () => {
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  // Initialize Navigation and Store
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const [loading, setLoading] = useState({
    profile: false,
    password: false,
    image: false,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("1");

  // Load user data on component mount
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await authService.getMe();
      const profileData: ProfileData = {
        fullName: response.data.fullName || "",
        companyName: response.data.companyName || "",
        country: response.data.country || "",
        phone: response.data.phone || "",
        email: response.data.email || "",
        languagePreference: response.data.languagePreference || "en",
        profileImage: response.data.profileImage || "",
      };

      setImagePreview(`${URL}${profileData.profileImage}`);
      profileForm.setFieldsValue(profileData);
    } catch (error: any) {
      console.error("Failed to fetch user data", error);
      // We do not redirect here to avoid loops if the token is valid but data fetch fails
    }
  };

  const handleProfileUpdate = async (values: ProfileData) => {
    setLoading({ ...loading, profile: true });

    try {
      // Create FormData - Your service expects FormData for updateProfile
      const formData = new FormData();
      formData.append("fullName", values.fullName || "");
      formData.append("companyName", values.companyName || "");
      formData.append("country", values.country || "");
      formData.append("phone", values.phone || "");
      formData.append("email", values.email || ""); // Usually email is read-only, but including if needed
      formData.append("languagePreference", values.languagePreference || "en");

      if (imageFile) {
        formData.append("profileImage", imageFile);
      }

      await authService.updateProfile(formData);

      message.success("Profile updated successfully");
      setImageFile(null);
      await fetchUserData(); // Refresh data
    } catch (error: any) {
      message.error(error.message || error.msg || "Failed to update profile");
    } finally {
      setLoading({ ...loading, profile: false });
    }
  };

  const handlePasswordChange = async (values: PasswordData) => {
    // Frontend validation
    if (values.newPassword !== values.confirmPassword) {
      message.error("New passwords do not match");
      return;
    }

    if (values.newPassword.length < 6) {
      message.error("Password must be at least 6 characters");
      return;
    }

    setLoading({ ...loading, password: true });

    try {
      // Call API
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      // SUCCESS FLOW
      message.success("Password changed successfully. Redirecting to login...");
      passwordForm.resetFields();

      // Wait 2 seconds so user sees the message, then logout and redirect
      setTimeout(() => {
        logout(); // Clear token from store
        navigate("/login"); // Redirect
      }, 2000);
    } catch (error: any) {
      // ERROR FLOW - Just show message, DO NOT redirect
      console.error("Password change failed:", error);
      const errorMsg =
        error.msg || error.message || "Failed to change password";
      message.error(errorMsg);
    } finally {
      setLoading({ ...loading, password: false });
    }
  };

  const handleImageChange = (info: any) => {
    const file = info.file;

    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      message.error("Image size must be less than 5MB");
      return;
    }

    // Check file type
    if (!file.type.startsWith("image/")) {
      message.error("Please select an image file");
      return;
    }

    setImageFile(file.originFileObj);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file.originFileObj);
  };

  const handleImageUpdate = async () => {
    if (!imageFile) return;

    setLoading({ ...loading, image: true });

    try {
      await authService.updateProfileImage(imageFile);
      message.success("Profile image updated successfully");
      setImageFile(null);
      await fetchUserData(); // Refresh data
    } catch (error: any) {
      message.error(error.message || "Failed to update image");
    } finally {
      setLoading({ ...loading, image: false });
    }
  };

  const handleDeleteImage = async () => {
    if (!confirm("Are you sure you want to remove your profile image?")) return;

    setLoading({ ...loading, image: true });

    try {
      await authService.deleteProfileImage();
      message.success("Profile image removed successfully");
      setImagePreview(null);
      setImageFile(null);
      await fetchUserData(); // Refresh data
    } catch (error: any) {
      message.error(error.message || "Failed to remove image");
    } finally {
      setLoading({ ...loading, image: false });
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // ... (Countries and Languages arrays remain the same)
  const countries = [
    "Algeria",
    "Angola",
    "Benin",
    "Botswana",
    "Burkina Faso",
    "Burundi",
    "Cabo Verde",
    "Cameroon",
    "Central African Republic",
    "Chad",
    "Comoros",
    "Congo",
    "Democratic Republic of the Congo",
    "Djibouti",
    "Egypt",
    "Equatorial Guinea",
    "Eritrea",
    "Eswatini",
    "Ethiopia",
    "Gabon",
    "Gambia",
    "Ghana",
    "Guinea",
    "Guinea-Bissau",
    "Kenya",
    "Lesotho",
    "Liberia",
    "Libya",
    "Madagascar",
    "Malawi",
    "Mali",
    "Mauritania",
    "Mauritius",
    "Morocco",
    "Mozambique",
    "Namibia",
    "Niger",
    "Nigeria",
    "Rwanda",
    "Sao Tome and Principe",
    "Senegal",
    "Seychelles",
    "Sierra Leone",
    "Somalia",
    "South Africa",
    "South Sudan",
    "Sudan",
    "Tanzania",
    "Togo",
    "Tunisia",
    "Uganda",
    "Zambia",
    "Zimbabwe",
  ];

  const languages = [
    { value: "en", label: "English" },
    { value: "am", label: "Amharic" },
    { value: "zh", label: "Chinese" },
    { value: "om", label: "Oromiffa" },
  ];

  return (
    <div style={{ padding: "24px", background: "#f0f2f5", minHeight: "100vh" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <Card
          title={
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <UserOutlined />
              <span>My Profile</span>
            </div>
          }
          bordered={false}
          style={{
            borderRadius: "12px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
          }}
        >
          {/* Avatar Section */}
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <div style={{ position: "relative", display: "inline-block" }}>
              <Avatar
                size={120}
                src={imagePreview}
                style={{
                  backgroundColor: imagePreview ? "transparent" : "#1890ff",
                  fontSize: "36px",
                  border: "4px solid #fff",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                }}
              >
                {!imagePreview &&
                  getInitials(profileForm.getFieldValue("fullName") || "U")}
              </Avatar>

              <Upload
                showUploadList={false}
                beforeUpload={() => false}
                onChange={handleImageChange}
                accept="image/*"
              >
                <Button
                  shape="circle"
                  icon={<CameraOutlined />}
                  style={{
                    position: "absolute",
                    bottom: "0",
                    right: "0",
                    background: "#1890ff",
                    color: "white",
                    border: "2px solid white",
                  }}
                />
              </Upload>
            </div>

            {imageFile && (
              <div
                style={{
                  marginTop: "16px",
                  display: "flex",
                  gap: "8px",
                  justifyContent: "center",
                }}
              >
                <Button
                  type="primary"
                  onClick={handleImageUpdate}
                  loading={loading.image}
                  icon={<SaveOutlined />}
                >
                  Save Image
                </Button>
                <Button
                  onClick={() => {
                    setImageFile(null);
                    fetchUserData();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  danger
                  onClick={handleDeleteImage}
                  loading={loading.image}
                  icon={<DeleteOutlined />}
                >
                  Remove
                </Button>
              </div>
            )}

            <div style={{ marginTop: "16px" }}>
              <h2
                style={{ margin: "8px 0", fontSize: "24px", fontWeight: "600" }}
              >
                {profileForm.getFieldValue("fullName") || "Your Name"}
              </h2>
              <p style={{ color: "#666", margin: "4px 0" }}>
                {profileForm.getFieldValue("companyName") ||
                  "No company specified"}
              </p>
              <p style={{ color: "#999", margin: "4px 0" }}>
                {profileForm.getFieldValue("email")}
              </p>
            </div>
          </div>

          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            {/* Profile Information Tab */}
            <TabPane tab="Profile Information" key="1">
              <Form
                form={profileForm}
                layout="vertical"
                onFinish={handleProfileUpdate}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "16px",
                  }}
                >
                  <Form.Item
                    label="Full Name"
                    name="fullName"
                    rules={[
                      {
                        required: true,
                        message: "Please enter your full name",
                      },
                    ]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="Enter your full name"
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: "Please enter your email" },
                      { type: "email", message: "Please enter a valid email" },
                    ]}
                  >
                    <Input
                      prefix={<MailOutlined />}
                      placeholder="your.email@example.com"
                      size="large"
                      disabled
                    />
                  </Form.Item>

                  <Form.Item label="Company Name" name="companyName">
                    <Input
                      prefix={<GlobalOutlined />}
                      placeholder="Your company name"
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Phone Number"
                    name="phone"
                    rules={[
                      {
                        required: true,
                        message: "Please enter your phone number",
                      },
                    ]}
                  >
                    <Input
                      prefix={<PhoneOutlined />}
                      placeholder="+1 (555) 123-4567"
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Country"
                    name="country"
                    rules={[
                      { required: true, message: "Please select your country" },
                    ]}
                  >
                    <Select placeholder="Select a country" size="large">
                      {countries.map((country) => (
                        <Option key={country} value={country}>
                          {country}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item
                    label="Language Preference"
                    name="languagePreference"
                  >
                    <Select placeholder="Select language" size="large">
                      {languages.map((lang) => (
                        <Option key={lang.value} value={lang.value}>
                          {lang.label}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </div>

                <Form.Item style={{ marginTop: "24px", textAlign: "right" }}>
                  <Button
                    onClick={() => fetchUserData()}
                    style={{ marginRight: "12px" }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading.profile}
                    icon={<SaveOutlined />}
                  >
                    Save Changes
                  </Button>
                </Form.Item>
              </Form>
            </TabPane>

            {/* Change Password Tab */}
            <TabPane tab="Change Password" key="2">
              <Form
                form={passwordForm}
                layout="vertical"
                onFinish={handlePasswordChange}
                style={{ maxWidth: "500px" }}
              >
                <Form.Item
                  label="Current Password"
                  name="currentPassword"
                  rules={[
                    {
                      required: true,
                      message: "Please enter your current password",
                    },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Enter current password"
                    size="large"
                  />
                </Form.Item>

                <Form.Item
                  label="New Password"
                  name="newPassword"
                  rules={[
                    { required: true, message: "Please enter a new password" },
                    {
                      min: 6,
                      message: "Password must be at least 6 characters",
                    },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="At least 6 characters"
                    size="large"
                  />
                </Form.Item>

                <Form.Item
                  label="Confirm New Password"
                  name="confirmPassword"
                  rules={[
                    {
                      required: true,
                      message: "Please confirm your new password",
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("newPassword") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error("Passwords do not match")
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Re-enter new password"
                    size="large"
                  />
                </Form.Item>

                <Form.Item style={{ marginTop: "24px", textAlign: "right" }}>
                  <Button
                    onClick={() => passwordForm.resetFields()}
                    style={{ marginRight: "12px" }}
                  >
                    Clear
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading.password}
                  >
                    Change Password
                  </Button>
                </Form.Item>
              </Form>
            </TabPane>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default AdminProfile;

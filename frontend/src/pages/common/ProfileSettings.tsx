import { useState, useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Upload,
  Avatar,
  message,
  Tabs,
  Card,
  Tag,
  Divider,
  Spin,
} from "antd";
import {
  UserOutlined,
  UploadOutlined,
  LockOutlined,
  IdcardOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  BankOutlined,
} from "@ant-design/icons";
import {
  authService,
  User,
  UpdateProfileData,
} from "../../api/services/authService";
import type { UploadFile } from "antd/es/upload/interface";

const { TabPane } = Tabs;

export default function ProfileSettings() {
  // State
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Image Upload State
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewImage, setPreviewImage] = useState<string>("");

  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  // 1. Fetch User Data
  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const response = await authService.getCurrentUser();
      if (response.data) {
        setUser(response.data);

        // Pre-fill form
        profileForm.setFieldsValue({
          fullName: response.data.fullName,
          companyName: response.data.companyName,
          phone: response.data.phone,
          country: response.data.country,
          languagePreference: response.data.languagePreference,
        });

        // Set avatar preview if exists
        // Assuming your backend serves static files at http://localhost:5000/
        if (response.data.profileImage) {
          // Adjust the base URL to match your backend's static file serving logic
          const baseURL =
            import.meta.env.VITE_API_URL?.replace("/api", "") ||
            "http://localhost:5000";
          setPreviewImage(`${baseURL}${response.data.profileImage}`);
        }
      }
    } catch (error) {
      message.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  // 2. Handle Profile Update
  const handleProfileUpdate = async (values: any) => {
    setUpdating(true);
    try {
      const payload: UpdateProfileData = {
        fullName: values.fullName,
        companyName: values.companyName,
        phone: values.phone,
        country: values.country,
        languagePreference: values.languagePreference,
        // Include file if a new one was selected
        profileImage:
          fileList.length > 0 ? (fileList[0].originFileObj as File) : undefined,
      };

      const response = await authService.updateProfile(payload);

      message.success("Profile updated successfully!");
      setUser(response.data || null); // Update local state
      setFileList([]); // Clear file input
    } catch (error: any) {
      console.error(error);
      message.error(error.msg || "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  // 3. Handle Password Change
  const handlePasswordChange = async (values: any) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error("New passwords do not match!");
      return;
    }

    setUpdating(true);
    try {
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success("Password changed successfully");
      passwordForm.resetFields();
    } catch (error: any) {
      message.error(error.msg || "Failed to change password");
    } finally {
      setUpdating(false);
    }
  };

  // Helper: Handle Image Selection
  const handleFileChange = ({ fileList: newFileList }: any) => {
    setFileList(newFileList.slice(-1)); // Keep only 1 file

    // Create preview
    if (newFileList.length > 0 && newFileList[0].originFileObj) {
      const url = URL.createObjectURL(newFileList[0].originFileObj);
      setPreviewImage(url);
    }
  };

  if (loading)
    return (
      <div className="p-12 text-center">
        <Spin size="large" />
      </div>
    );

  return (
    <div className="p-6 min-h-screen bg-gray-50 flex justify-center">
      <div className="w-full max-w-4xl">
        <h1 className="text-3xl font-bold text-[#0A1A4E] mb-6">
          Account Settings
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* LEFT COLUMN: User Card */}
          <div className="md:col-span-1">
            <Card className="shadow-sm border-gray-200 text-center">
              <div className="flex flex-col items-center">
                <Avatar
                  size={100}
                  src={previewImage}
                  icon={<UserOutlined />}
                  className="mb-4 border-4 border-gray-100"
                />
                <h2 className="text-xl font-bold text-gray-800">
                  {user?.fullName}
                </h2>
                <p className="text-gray-500 mb-2">{user?.email}</p>
                <Tag color="blue" className="px-3 py-1 rounded-full uppercase">
                  {user?.accountType}
                </Tag>
              </div>
              <Divider />
              <div className="text-left space-y-3">
                <div className="flex items-center text-gray-600">
                  <GlobalOutlined className="mr-2" /> {user?.country || "N/A"}
                </div>
                <div className="flex items-center text-gray-600">
                  <PhoneOutlined className="mr-2" /> {user?.phone || "N/A"}
                </div>
                <div className="flex items-center text-gray-600">
                  <BankOutlined className="mr-2" />{" "}
                  {user?.companyName || "Individual"}
                </div>
              </div>
            </Card>
          </div>

          {/* RIGHT COLUMN: Forms */}
          <div className="md:col-span-2">
            <Card className="shadow-sm border-gray-200">
              <Tabs defaultActiveKey="1">
                {/* TAB 1: EDIT PROFILE */}
                <TabPane
                  tab={
                    <span>
                      <IdcardOutlined /> Edit Profile
                    </span>
                  }
                  key="1"
                >
                  <Form
                    form={profileForm}
                    layout="vertical"
                    onFinish={handleProfileUpdate}
                    className="mt-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Form.Item
                        name="fullName"
                        label="Full Name"
                        rules={[{ required: true }]}
                      >
                        <Input prefix={<UserOutlined />} />
                      </Form.Item>
                      <Form.Item name="phone" label="Phone Number">
                        <Input prefix={<PhoneOutlined />} />
                      </Form.Item>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Form.Item name="country" label="Country">
                        <Input prefix={<GlobalOutlined />} />
                      </Form.Item>
                      <Form.Item name="companyName" label="Company Name">
                        <Input prefix={<BankOutlined />} />
                      </Form.Item>
                    </div>

                    <Form.Item label="Profile Picture">
                      <Upload
                        listType="picture"
                        maxCount={1}
                        fileList={fileList}
                        onChange={handleFileChange}
                        beforeUpload={() => false} // Prevent auto upload
                      >
                        <Button icon={<UploadOutlined />}>
                          Select New Image
                        </Button>
                      </Upload>
                    </Form.Item>

                    <Form.Item>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={updating}
                        style={{
                          backgroundColor: "#0A1A4E",
                          borderColor: "#0A1A4E",
                        }}
                      >
                        Save Changes
                      </Button>
                    </Form.Item>
                  </Form>
                </TabPane>

                {/* TAB 2: SECURITY */}
                <TabPane
                  tab={
                    <span>
                      <LockOutlined /> Security
                    </span>
                  }
                  key="2"
                >
                  <Form
                    form={passwordForm}
                    layout="vertical"
                    onFinish={handlePasswordChange}
                    className="mt-4 max-w-md"
                  >
                    <Form.Item
                      name="currentPassword"
                      label="Current Password"
                      rules={[{ required: true, message: "Required" }]}
                    >
                      <Input.Password prefix={<LockOutlined />} />
                    </Form.Item>

                    <Divider />

                    <Form.Item
                      name="newPassword"
                      label="New Password"
                      rules={[
                        { required: true, message: "Required" },
                        { min: 6, message: "Must be at least 6 characters" },
                      ]}
                    >
                      <Input.Password prefix={<LockOutlined />} />
                    </Form.Item>

                    <Form.Item
                      name="confirmPassword"
                      label="Confirm New Password"
                      dependencies={["newPassword"]}
                      rules={[
                        { required: true, message: "Required" },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (
                              !value ||
                              getFieldValue("newPassword") === value
                            ) {
                              return Promise.resolve();
                            }
                            return Promise.reject(
                              new Error("Passwords do not match!")
                            );
                          },
                        }),
                      ]}
                    >
                      <Input.Password prefix={<LockOutlined />} />
                    </Form.Item>

                    <Form.Item>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={updating}
                        danger
                      >
                        Update Password
                      </Button>
                    </Form.Item>
                  </Form>
                </TabPane>
              </Tabs>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

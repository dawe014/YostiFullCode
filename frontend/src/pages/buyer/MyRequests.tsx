// src/pages/buyer/MyRequests.tsx
import { useState, useEffect } from "react";
import {
  Table,
  Button,
  Tag,
  Drawer,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Checkbox,
  Space,
  message,
  Popconfirm,
  Tooltip,
} from "antd";
import {
  EyeOutlined,
  PlusOutlined,
  CloseOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { sourcingService } from "../../api/services/sourcingService";
import RequestDetailsModal from "./components/RequestDetailsModal"; // Import the new component

import type {
  SourcingRequest,
  CreateSourcingData,
  UpdateSourcingData,
} from "../../api/services/sourcingService";

const { Option } = Select;

export default function MyRequests() {
  // ==============================
  // State Management
  // ==============================
  const [requests, setRequests] = useState<SourcingRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Drawer (Create/Edit) & Modal (View) State
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false); // New state for Modal
  const [isEditMode, setIsEditMode] = useState(false);

  // Data State
  const [selectedRequest, setSelectedRequest] =
    useState<SourcingRequest | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");

  const [form] = Form.useForm();

  // ==============================
  // 1. READ: Fetch Data
  // ==============================
  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await sourcingService.getMyRequests();
      if (response && response.data) {
        setRequests(response.data);
      }
    } catch (error: any) {
      message.error(error.msg || "Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // ==============================
  // 2. CREATE & UPDATE: Handle Form Submit
  // ==============================
  const handleFormSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      // Prepare payload
      const payload: CreateSourcingData = {
        productName: values.productName,
        description: values.description,
        quantity: values.quantity,
        targetPrice: values.targetPrice,
        supplierRegion: values.supplierRegion,
        sampleRequired: values.sampleRequired || false,
        deadline: values.deadline ? values.deadline.toISOString() : undefined,
      };

      if (isEditMode && editingId) {
        // --- UPDATE MODE ---
        await sourcingService.updateRequest(
          editingId,
          payload as UpdateSourcingData
        );
        message.success("Request updated successfully");
      } else {
        // --- CREATE MODE ---
        await sourcingService.createRequest(payload);
        message.success("Request created successfully");
      }

      // Cleanup and Refresh
      closeDrawer();
      fetchRequests();
    } catch (error: any) {
      console.error(error);
      message.error(error.msg || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  // ==============================
  // 3. DELETE: Handle Removal
  // ==============================
  const handleDelete = async (id: string) => {
    try {
      await sourcingService.deleteRequest(id);
      message.success("Request deleted successfully");
      // Remove from local state immediately for speed
      setRequests((prev) => prev.filter((req) => req._id !== id));
    } catch (error: any) {
      message.error(error.msg || "Failed to delete request");
    }
  };

  // ==============================
  // 4. QUOTE ACTIONS (Accept/Reject)
  // ==============================

  // Open the Modal
  const handleViewDetails = (record: SourcingRequest) => {
    setSelectedRequest(record);
    setDetailModalVisible(true);
  };

  // Accept Quote Handler
  const handleAcceptQuote = async (quoteId: string) => {
    try {
      // Assuming sourcingService has this method. If not, you need to add it to your service file.
      // await sourcingService.acceptQuote(quoteId);

      // Simulating API call for now if method doesn't exist
      console.log(`Accepted quote: ${quoteId}`);

      message.success("Quote accepted successfully!");

      // Refresh data to reflect status change
      await fetchRequests();
      setDetailModalVisible(false);
    } catch (error: any) {
      message.error(error.msg || "Failed to accept quote");
    }
  };

  // Reject Quote Handler
  const handleRejectQuote = async (quoteId: string) => {
    try {
      // Assuming sourcingService has this method
      // await sourcingService.rejectQuote(quoteId);

      console.log(`Rejected quote: ${quoteId}`);

      message.info("Quote rejected");
      await fetchRequests();
    } catch (error: any) {
      message.error(error.msg || "Action failed");
    }
  };

  // ==============================
  // Helper Functions
  // ==============================

  const openCreateDrawer = () => {
    setIsEditMode(false);
    setEditingId(null);
    form.resetFields();
    setDrawerVisible(true);
  };

  const openEditDrawer = (record: SourcingRequest) => {
    setIsEditMode(true);
    setEditingId(record._id);

    // Ant Design Form needs dayjs object for DatePicker
    form.setFieldsValue({
      ...record,
      deadline: record.deadline ? dayjs(record.deadline) : null,
    });

    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    form.resetFields();
    setIsEditMode(false);
    setEditingId(null);
  };

  // Filter Logic
  const filteredRequests = statusFilter
    ? requests.filter((r) => r.status === statusFilter)
    : requests;

  // ==============================
  // Table Configuration
  // ==============================
  const columns = [
    {
      title: "Product Name",
      dataIndex: "productName",
      key: "productName",
      render: (text: string) => (
        <span className="font-semibold text-[#0A1A4E]">{text}</span>
      ),
    },
    { title: "Quantity", dataIndex: "quantity", key: "quantity" },
    {
      title: "Target Price",
      dataIndex: "targetPrice",
      key: "targetPrice",
      render: (price: number) => (price ? `$${price}` : "N/A"),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        let color = "default";
        if (status === "open") color = "#FFD700"; // Gold
        if (status === "quoted") color = "#1890ff"; // Blue
        if (status === "completed") color = "#52c41a"; // Green

        return (
          <Tag
            color={color}
            className={
              status === "open"
                ? "text-gray-800 font-bold"
                : "text-white font-bold"
            }
          >
            {status.toUpperCase()}
          </Tag>
        );
      },
    },
    {
      title: "Deadline",
      dataIndex: "deadline",
      key: "deadline",
      render: (date: string) => (date ? dayjs(date).format("YYYY-MM-DD") : "-"),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: SourcingRequest) => (
        <Space size="middle">
          {/* View Details & Quotes */}
          <Tooltip title="View Quotes & Details">
            <Button
              type="text"
              icon={<EyeOutlined style={{ color: "#0A1A4E" }} />}
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>

          {/* Edit (Only if not completed) */}
          <Tooltip title="Edit Request">
            <Button
              type="text"
              disabled={record.status === "completed"}
              icon={
                <EditOutlined
                  style={{
                    color: record.status === "completed" ? "gray" : "#faad14",
                  }}
                />
              }
              onClick={() => openEditDrawer(record)}
            />
          </Tooltip>

          {/* Delete */}
          <Tooltip title="Delete">
            <Popconfirm
              title="Delete this request?"
              description="Are you sure? This action cannot be undone."
              onConfirm={() => handleDelete(record._id)}
              okText="Yes"
              cancelText="No"
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  // ==============================
  // Render
  // ==============================
  return (
    <div className="p-6 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#0A1A4E]">
            My Sourcing Requests
          </h1>
          <p className="text-gray-500">Manage your product sourcing needs</p>
        </div>

        <Space>
          {drawerVisible && (
            <Button icon={<CloseOutlined />} onClick={closeDrawer}>
              Cancel
            </Button>
          )}
          <Button
            type="primary"
            icon={<PlusOutlined />}
            style={{ backgroundColor: "#0A1A4E", borderColor: "#0A1A4E" }}
            onClick={openCreateDrawer}
          >
            Create New Request
          </Button>
        </Space>
      </div>

      {/* Filter Tabs */}
      <div className="mb-4">
        <Space wrap>
          {["all", "open", "quoted", "completed"].map((status) => (
            <Button
              key={status}
              type={
                statusFilter === status ||
                (statusFilter === "" && status === "all")
                  ? "primary"
                  : "default"
              }
              style={{
                backgroundColor:
                  statusFilter === status ||
                  (statusFilter === "" && status === "all")
                    ? "#0A1A4E"
                    : "#fff",
                color:
                  statusFilter === status ||
                  (statusFilter === "" && status === "all")
                    ? "#FFD700"
                    : "#0A1A4E",
                borderColor: "#0A1A4E",
              }}
              onClick={() => setStatusFilter(status === "all" ? "" : status)}
            >
              {status.toUpperCase()}
            </Button>
          ))}
        </Space>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <Table
          loading={loading}
          dataSource={filteredRequests}
          columns={columns}
          rowKey="_id"
          pagination={{ pageSize: 8, position: ["bottomRight"] }}
          scroll={{ x: 800 }}
        />
      </div>

      {/* =======================
          MODAL: View Details & Quotes (New)
         ======================= */}
      <RequestDetailsModal
        visible={detailModalVisible}
        onClose={() => setDetailModalVisible(false)}
        request={selectedRequest}
        onAcceptQuote={handleAcceptQuote}
        onRejectQuote={handleRejectQuote}
      />

      {/* =======================
          DRAWER: Create/Edit 
         ======================= */}
      <Drawer
        title={
          isEditMode ? "Edit Sourcing Request" : "Create New Sourcing Request"
        }
        width={480}
        onClose={closeDrawer}
        open={drawerVisible}
        extra={<Button onClick={closeDrawer}>Cancel</Button>}
      >
        <Form form={form} layout="vertical" onFinish={handleFormSubmit}>
          <Form.Item
            name="productName"
            label="Product Name"
            rules={[{ required: true, message: "Please enter product name" }]}
          >
            <Input placeholder="e.g. Cotton T-Shirts" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: "Please provide details" }]}
          >
            <Input.TextArea
              rows={5}
              placeholder="Detailed specs, materials, colors, packaging requirements..."
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="quantity"
              label="Quantity"
              rules={[{ required: true, message: "Required" }]}
            >
              <InputNumber className="w-full" min={1} />
            </Form.Item>

            <Form.Item name="targetPrice" label="Target Price ($)">
              <InputNumber className="w-full" min={0} step={0.01} prefix="$" />
            </Form.Item>
          </div>

          <Form.Item name="supplierRegion" label="Preferred Supplier Region">
            <Select placeholder="Select Region">
              <Option value="Any">Any</Option>
              <Option value="Yiwu">Yiwu (Small Commodities)</Option>
              <Option value="Guangzhou">
                Guangzhou (Clothing/Electronics)
              </Option>
              <Option value="Shenzhen">Shenzhen (Tech/Electronics)</Option>
              <Option value="Ningbo">Ningbo (Industrial)</Option>
            </Select>
          </Form.Item>

          <Form.Item name="sampleRequired" valuePropName="checked">
            <Checkbox>Sample Required before bulk order</Checkbox>
          </Form.Item>

          <Form.Item
            name="deadline"
            label="Request Deadline"
            rules={[{ required: true, message: "Please select a date" }]}
          >
            <DatePicker
              className="w-full"
              disabledDate={(current) =>
                current && current < dayjs().endOf("day")
              }
            />
          </Form.Item>

          <Form.Item className="mt-8">
            <Button
              type="primary"
              htmlType="submit"
              className="w-full h-10 text-lg"
              loading={submitting}
              style={{
                backgroundColor: "#0A1A4E",
                borderColor: "#0A1A4E",
              }}
            >
              {isEditMode ? "Update Request" : "Submit Request"}
            </Button>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
}

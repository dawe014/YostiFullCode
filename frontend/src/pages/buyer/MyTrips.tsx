// src/pages/buyer/MyTrips.tsx
import { useState, useEffect } from "react";
import {
  Table,
  Tag,
  Button,
  Tabs,
  Drawer,
  Form,
  Input,
  DatePicker,
  InputNumber,
  Switch,
  message,
  Card,
  Spin,
} from "antd";
import { PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { tripService } from "../../api/services/tripService";
import type {
  BusinessTrip,
  CreateTripData,
  VisaInvitation,
  CreateVisaData,
} from "../../api/services/tripService";
const { TabPane } = Tabs;

export default function MyTrips() {
  // Data State
  const [businessTrips, setBusinessTrips] = useState<BusinessTrip[]>([]);
  const [visaInvitations, setVisaInvitations] = useState<VisaInvitation[]>([]);

  // UI State
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("trips"); // 'trips' or 'visa'

  const [form] = Form.useForm();

  // Load data on mount and tab change
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "trips") {
        const res = await tripService.getMyTrips();
        setBusinessTrips(res.data);
      } else {
        const res = await tripService.getMyVisas();
        setVisaInvitations(res.data);
      }
    } catch (error: any) {
      message.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const openDrawer = () => {
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    form.resetFields();
  };

  const handleAddEntry = async (values: any) => {
    setSubmitting(true);
    try {
      if (activeTab === "trips") {
        // Prepare Payload for Trip
        const payload: CreateTripData = {
          arrivalCity: values.arrivalCity,
          arrivalDate: values.arrivalDate.toISOString(),
          durationDays: values.durationDays,
          hotelBooking: values.hotelBooking || false,
          transport: values.transport || false,
          translator: values.translator || false,
        };

        await tripService.createTrip(payload);
        message.success("Business Trip requested successfully!");
      } else {
        // Prepare Payload for Visa
        const payload: CreateVisaData = {
          passportNumber: values.passportNumber,
          nationality: values.nationality,
          plannedArrivalDate: values.plannedArrivalDate.toISOString(),
          durationDays: values.durationDays,
          purpose: values.purpose,
        };

        await tripService.createVisa(payload);
        message.success("Visa Invitation requested successfully!");
      }

      closeDrawer();
      fetchData(); // Refresh list
    } catch (error: any) {
      console.error(error);
      message.error(error.msg || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  // --- Table Columns (Mapped to Mongoose CamelCase fields) ---

  const tripColumns = [
    {
      title: "Trip ID",
      dataIndex: "_id",
      key: "_id",
      render: (id: string) => (
        <span className="text-xs text-gray-400">...{id.slice(-6)}</span>
      ),
    },
    {
      title: "Arrival City",
      dataIndex: "arrivalCity",
      key: "arrivalCity",
      className: "font-semibold",
    },
    {
      title: "Arrival Date",
      dataIndex: "arrivalDate",
      key: "arrivalDate",
      render: (d: string) => dayjs(d).format("YYYY-MM-DD"),
    },
    {
      title: "Duration",
      dataIndex: "durationDays",
      key: "durationDays",
      render: (d: number) => `${d} Days`,
    },
    {
      title: "Services",
      key: "services",
      render: (_: any, r: BusinessTrip) => (
        <div className="flex gap-1 flex-wrap">
          {r.hotelBooking && <Tag color="blue">Hotel</Tag>}
          {r.transport && <Tag color="cyan">Transport</Tag>}
          {r.translator && <Tag color="purple">Translator</Tag>}
          {!r.hotelBooking && !r.transport && !r.translator && (
            <span className="text-gray-400 text-xs">None</span>
          )}
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        let color = "default";
        if (status === "planned") color = "blue";
        else if (status === "ongoing") color = "orange";
        else if (status === "completed") color = "green";
        else if (status === "cancelled") color = "red";
        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      },
    },
  ];

  const visaColumns = [
    {
      title: "Passport No.",
      dataIndex: "passportNumber",
      key: "passportNumber",
    },
    { title: "Nationality", dataIndex: "nationality", key: "nationality" },
    {
      title: "Planned Arrival",
      dataIndex: "plannedArrivalDate",
      key: "plannedArrivalDate",
      render: (d: string) => dayjs(d).format("YYYY-MM-DD"),
    },
    {
      title: "Duration",
      dataIndex: "durationDays",
      key: "durationDays",
      render: (d: number) => `${d} Days`,
    },
    { title: "Purpose", dataIndex: "purpose", key: "purpose", ellipsis: true },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        let color = "default";
        if (status === "pending") color = "orange";
        else if (status === "approved") color = "green";
        else if (status === "rejected") color = "red";
        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      },
    },
  ];

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#0A1A4E]">Travel Services</h1>
          <p className="text-gray-500">
            Manage business trips and visa invitations
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchData}
            loading={loading}
          >
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            style={{
              backgroundColor: "#0A1A4E",
              borderColor: "#0A1A4E",
            }}
            onClick={openDrawer}
          >
            {activeTab === "trips" ? "Request Trip" : "Request Visa"}
          </Button>
        </div>
      </div>

      {/* TABS & TABLES */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <Tabs activeKey={activeTab} onChange={setActiveTab} type="card">
          <TabPane tab="Business Trips" key="trips">
            <Table
              dataSource={businessTrips}
              columns={tripColumns}
              rowKey="_id"
              loading={loading}
              pagination={{ position: ["bottomRight"], pageSize: 5 }}
            />
          </TabPane>

          <TabPane tab="Visa Invitations" key="visa">
            <Table
              dataSource={visaInvitations}
              columns={visaColumns}
              rowKey="_id"
              loading={loading}
              pagination={{ position: ["bottomRight"], pageSize: 5 }}
            />
          </TabPane>
        </Tabs>
      </div>

      {/* DYNAMIC DRAWER */}
      <Drawer
        title={
          activeTab === "trips" ? "Request New Trip" : "Request Visa Invitation"
        }
        placement="right"
        width={420}
        onClose={closeDrawer}
        open={drawerVisible}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleAddEntry}>
          {/* FIELDS FOR BUSINESS TRIPS */}
          {activeTab === "trips" ? (
            <>
              <Form.Item
                name="arrivalCity"
                label="Arrival City"
                rules={[{ required: true, message: "Please enter city" }]}
              >
                <Input placeholder="e.g. Guangzhou" />
              </Form.Item>

              <div className="grid grid-cols-2 gap-4">
                <Form.Item
                  name="arrivalDate"
                  label="Arrival Date"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <DatePicker
                    className="w-full"
                    disabledDate={(d) => d && d < dayjs().endOf("day")}
                  />
                </Form.Item>
                <Form.Item
                  name="durationDays"
                  label="Duration (days)"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <InputNumber className="w-full" min={1} />
                </Form.Item>
              </div>

              <Card
                title="Additional Services"
                size="small"
                className="bg-gray-50 border-gray-200"
              >
                <Form.Item
                  name="hotelBooking"
                  label="Hotel Booking"
                  valuePropName="checked"
                  className="mb-2"
                >
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
                <Form.Item
                  name="transport"
                  label="Airport Transport"
                  valuePropName="checked"
                  className="mb-2"
                >
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
                <Form.Item
                  name="translator"
                  label="Translator"
                  valuePropName="checked"
                  className="mb-0"
                >
                  <Switch checkedChildren="Yes" unCheckedChildren="No" />
                </Form.Item>
              </Card>
            </>
          ) : (
            /* FIELDS FOR VISA INVITATIONS */
            <>
              <Form.Item
                name="passportNumber"
                label="Passport Number"
                rules={[{ required: true, message: "Required" }]}
              >
                <Input placeholder="P12345678" />
              </Form.Item>
              <Form.Item
                name="nationality"
                label="Nationality"
                rules={[{ required: true, message: "Required" }]}
              >
                <Input placeholder="e.g. Ethiopian" />
              </Form.Item>

              <div className="grid grid-cols-2 gap-4">
                <Form.Item
                  name="plannedArrivalDate"
                  label="Planned Arrival"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <DatePicker
                    className="w-full"
                    disabledDate={(d) => d && d < dayjs().endOf("day")}
                  />
                </Form.Item>
                <Form.Item
                  name="durationDays"
                  label="Duration (days)"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <InputNumber className="w-full" min={1} />
                </Form.Item>
              </div>

              <Form.Item
                name="purpose"
                label="Purpose of Visit"
                rules={[{ required: true, message: "Please describe purpose" }]}
              >
                <Input.TextArea
                  rows={3}
                  placeholder="e.g. Factory visit, signing contract..."
                />
              </Form.Item>
            </>
          )}

          <Form.Item className="mt-6">
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={submitting}
              size="large"
              style={{
                backgroundColor: "#0A1A4E",
                borderColor: "#0A1A4E",
              }}
            >
              Submit Request
            </Button>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
}

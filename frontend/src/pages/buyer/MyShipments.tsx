// src/pages/buyer/MyShipments.tsx
import { useState, useEffect } from "react";
import {
  Table,
  Drawer,
  Button,
  Form,
  Input,
  InputNumber,
  Select,
  Tag,
  Steps,
  message,
} from "antd";
import {
  EnvironmentOutlined,
  PlusOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import dayjs from "dayjs";
import "leaflet/dist/leaflet.css";

// 1. Import Service & Types
import { shipmentService } from "../../api/services/shipmentService";
import type {
  Shipment,
  ShipmentUpdate,
  CreateShipmentData,
} from "../../api/services/shipmentService";

// Fix Leaflet Marker Icon Issue in React
import L from "leaflet";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const { Option } = Select;
const { Step } = Steps;

export default function MyShipments() {
  // State
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [openBook, setOpenBook] = useState(false);
  const [openTrack, setOpenTrack] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(
    null
  );

  const [form] = Form.useForm();

  // Load Data
  useEffect(() => {
    fetchShipments();
  }, []);

  const fetchShipments = async () => {
    setLoading(true);
    try {
      const response = await shipmentService.getMyShipments();
      if (response && response.data) {
        setShipments(response.data);
      }
    } catch (error: any) {
      message.error(error.msg || "Failed to load shipments");
    } finally {
      setLoading(false);
    }
  };

  // Handle Booking Submit
  const handleBook = async (values: any) => {
    setSubmitting(true);
    try {
      const payload: CreateShipmentData = {
        pickupLocation: values.pickupLocation,
        destinationCountry: values.destinationCountry,
        destinationCity: values.destinationCity,
        goodsDescription: values.goodsDescription,
        weight: values.weight ? `${values.weight} kg` : undefined,
        volume: values.volume ? `${values.volume} cbm` : undefined,
        shippingMethod: values.shippingMethod,
        // Optional: you can add a date picker for estimated date if needed
      };

      await shipmentService.createShipment(payload);
      message.success("Shipment booking request sent!");

      form.resetFields();
      setOpenBook(false);
      fetchShipments(); // Refresh list
    } catch (error: any) {
      console.error(error);
      message.error(error.msg || "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  // Helper to get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "booked":
        return "blue";
      case "in-transit":
        return "orange";
      case "delivered":
        return "green";
      case "cancelled":
        return "red";
      default:
        return "default";
    }
  };

  // Table Columns
  const columns = [
    {
      title: "Tracking No.",
      dataIndex: "trackingNumber",
      key: "trackingNumber",
      render: (text: string) => (
        <span className="font-semibold text-[#0f3952]">
          {text || <span className="text-gray-400 italic">Pending...</span>}
        </span>
      ),
    },
    {
      title: "Destination",
      key: "destination",
      render: (_: any, r: Shipment) => (
        <span>
          {r.destinationCity}, {r.destinationCountry}
        </span>
      ),
    },
    {
      title: "Method",
      dataIndex: "shippingMethod",
      key: "shippingMethod",
      render: (text: string) => text.toUpperCase(),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status.toUpperCase()}</Tag>
      ),
    },
    {
      title: "Est. Delivery",
      dataIndex: "estimatedDeliveryDate",
      key: "estimatedDeliveryDate",
      render: (d: string) => (d ? dayjs(d).format("YYYY-MM-DD") : "-"),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Shipment) => (
        <Button
          icon={<EnvironmentOutlined />}
          style={{ backgroundColor: "#0f3952", color: "white", border: "none" }}
          size="small"
          onClick={() => {
            setSelectedShipment(record);
            setOpenTrack(true);
          }}
        >
          Track
        </Button>
      ),
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#0f3952]">My Shipments</h1>
          <p className="text-gray-500">Track and manage your logistics</p>
        </div>
        <Button
          icon={<PlusOutlined />}
          type="primary"
          style={{ backgroundColor: "#0f3952", borderColor: "#0f3952" }}
          size="large"
          onClick={() => setOpenBook(true)}
        >
          Book Shipment
        </Button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <Table
          loading={loading}
          dataSource={shipments}
          columns={columns}
          rowKey="_id"
          pagination={{ position: ["bottomRight"], pageSize: 6 }}
        />
      </div>

      {/* BOOKING DRAWER */}
      <Drawer
        title="Book New Shipment"
        open={openBook}
        width={480}
        onClose={() => setOpenBook(false)}
        destroyOnClose
      >
        <Form layout="vertical" form={form} onFinish={handleBook}>
          <Form.Item
            label="Pickup Location (Address/Warehouse)"
            name="pickupLocation"
            rules={[{ required: true, message: "Required" }]}
          >
            <Input placeholder="e.g. Supplier Factory, Yiwu" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Destination Country"
              name="destinationCountry"
              rules={[{ required: true, message: "Required" }]}
            >
              <Input placeholder="e.g. Kenya" />
            </Form.Item>
            <Form.Item
              label="Destination City"
              name="destinationCity"
              rules={[{ required: true, message: "Required" }]}
            >
              <Input placeholder="e.g. Nairobi" />
            </Form.Item>
          </div>

          <Form.Item
            label="Goods Description"
            name="goodsDescription"
            rules={[{ required: true, message: "Required" }]}
          >
            <Input.TextArea rows={3} placeholder="Describe items..." />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="Est. Weight (kg)" name="weight">
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item label="Est. Volume (m³)" name="volume">
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </div>

          <Form.Item
            label="Shipping Method"
            name="shippingMethod"
            rules={[{ required: true, message: "Required" }]}
          >
            <Select placeholder="Select Method">
              <Option value="sea">Sea Freight</Option>
              <Option value="air">Air Freight</Option>
              <Option value="express">Express Courier</Option>
            </Select>
          </Form.Item>

          <Button
            htmlType="submit"
            type="primary"
            loading={submitting}
            className="w-full h-10 mt-4"
            style={{
              backgroundColor: "#0f3952",
              borderColor: "#0f3952",
            }}
          >
            Confirm Booking
          </Button>
        </Form>
      </Drawer>

      {/* TRACKING DRAWER */}
      <Drawer
        title={
          <div className="flex flex-col">
            <span>Shipment Tracking</span>
            <span className="text-xs text-gray-500 font-normal">
              {selectedShipment?.trackingNumber ||
                "ID: " + selectedShipment?._id}
            </span>
          </div>
        }
        open={openTrack}
        width={500}
        onClose={() => setOpenTrack(false)}
      >
        {selectedShipment && (
          <div className="space-y-6">
            {/* 1. Map View (Static coordinate for demo if location text isn't geocodable easily without API) */}
            <div className="h-48 rounded-lg overflow-hidden border border-gray-300 relative z-0">
              {/* 
                  NOTE: In a real app, you would Geocode the 'location' string to [lat, lng] 
                  For now, we center on a generic location or hardcoded generic map.
               */}
              <MapContainer
                center={[25.0, 55.0]} // Generic center (e.g., Middle East hub)
                zoom={2}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {/* We just place a marker to visualize the UI, in reality use lat/lng from backend */}
                <Marker position={[25.0, 55.0]}>
                  <Popup>
                    Current Location:{" "}
                    {selectedShipment.updates &&
                    selectedShipment.updates.length > 0
                      ? selectedShipment.updates[
                          selectedShipment.updates.length - 1
                        ].location
                      : selectedShipment.pickupLocation}
                  </Popup>
                </Marker>
              </MapContainer>
            </div>

            {/* 2. Timeline Updates */}
            <div>
              <h3 className="font-bold text-[#0f3952] mb-4 flex items-center gap-2">
                <ClockCircleOutlined /> Tracking History
              </h3>

              {!selectedShipment.updates ||
              selectedShipment.updates.length === 0 ? (
                <div className="text-center text-gray-400 py-4 bg-gray-50 rounded">
                  No tracking updates available yet.
                </div>
              ) : (
                <Steps
                  direction="vertical"
                  size="small"
                  current={selectedShipment.updates.length - 1}
                >
                  {selectedShipment.updates.map(
                    (update: ShipmentUpdate, index: number) => (
                      <Step
                        key={update._id || index}
                        title={
                          <div className="flex justify-between w-full">
                            <span className="font-semibold">
                              {update.status}
                            </span>
                            <span className="text-xs text-gray-400 ml-4">
                              {dayjs(update.updateTime).format("MMM D, HH:mm")}
                            </span>
                          </div>
                        }
                        description={
                          <div>
                            <div className="text-xs font-bold text-gray-600 mb-1">
                              <EnvironmentOutlined /> {update.location}
                            </div>
                            <div className="text-gray-500">
                              {update.remarks}
                            </div>
                          </div>
                        }
                      />
                    )
                  )}
                </Steps>
              )}
            </div>

            {/* 3. Shipment Details Summary */}
            <div className="bg-gray-50 p-4 rounded border border-gray-200 text-sm space-y-2">
              <h4 className="font-bold border-b pb-2 mb-2">Shipment Details</h4>
              <div className="flex justify-between">
                <span className="text-gray-500">Goods:</span>
                <span className="font-medium">
                  {selectedShipment.goodsDescription}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Weight/Vol:</span>
                <span className="font-medium">
                  {selectedShipment.weight || "-"} /{" "}
                  {selectedShipment.volume || "-"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">From:</span>
                <span className="font-medium">
                  {selectedShipment.pickupLocation}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">To:</span>
                <span className="font-medium">
                  {selectedShipment.destinationCity},{" "}
                  {selectedShipment.destinationCountry}
                </span>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

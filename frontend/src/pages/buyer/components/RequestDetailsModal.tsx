import React, { useState } from "react";
import {
  Modal,
  Descriptions,
  Table,
  Tag,
  Button,
  Avatar,
  Space,
  Typography,
  Divider,
  Popconfirm,
  Empty,
} from "antd";
import {
  UserOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import type { SourcingRequest } from "../../../api/services/sourcingService"; // Adjust path

const { Title, Text } = Typography;

interface RequestDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  request: SourcingRequest | null;
  onAcceptQuote: (quoteId: string) => void; // Callback to parent or API call
  onRejectQuote: (quoteId: string) => void; // Callback to parent or API call
}

export default function RequestDetailsModal({
  visible,
  onClose,
  request,
  onAcceptQuote,
  onRejectQuote,
}: RequestDetailsModalProps) {
  if (!request) return null;

  // --- Quote Table Columns ---
  const quoteColumns = [
    {
      title: "Supplier",
      dataIndex: "supplier",
      key: "supplier",
      render: (supplier: any) => (
        <Space>
          <Avatar icon={<UserOutlined />} src={supplier?.profileImage} />
          <div className="flex flex-col">
            <Text strong>{supplier?.companyName || "Unknown Company"}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {supplier?.fullName}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: "Price / Unit",
      dataIndex: "price",
      key: "price",
      render: (price: number) => (
        <Text strong className="text-green-700">
          ${price?.toFixed(2)}
        </Text>
      ),
      sorter: (a: any, b: any) => a.price - b.price,
    },
    {
      title: "MOQ",
      dataIndex: "moq",
      key: "moq",
    },
    {
      title: "Lead Time",
      dataIndex: "leadTime",
      key: "leadTime",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const color =
          status === "accepted"
            ? "success"
            : status === "rejected"
            ? "error"
            : "processing";
        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      },
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: any) => (
        <Space>
          {record.status === "pending" && (
            <>
              <Popconfirm
                title="Accept this quote?"
                description="This will mark the request as Quoted/Completed."
                onConfirm={() => onAcceptQuote(record._id)}
                okText="Yes, Accept"
                cancelText="No"
              >
                <Button
                  type="primary"
                  size="small"
                  icon={<CheckCircleOutlined />}
                  style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
                >
                  Accept
                </Button>
              </Popconfirm>

              <Popconfirm
                title="Reject this quote?"
                onConfirm={() => onRejectQuote(record._id)}
                okText="Reject"
                cancelText="Cancel"
              >
                <Button danger size="small" icon={<CloseCircleOutlined />}>
                  Reject
                </Button>
              </Popconfirm>
            </>
          )}
          {record.status === "accepted" && (
            <Text type="success" strong>
              <CheckCircleOutlined /> Winner
            </Text>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Modal
      open={visible}
      onClose={onClose}
      onCancel={onClose}
      width={1000} // Wide modal for table visibility
      footer={[
        <Button key="close" onClick={onClose}>
          Close
        </Button>,
      ]}
      title={
        <div className="flex items-center gap-3">
          <span className="text-xl text-[#0A1A4E] font-bold">
            Request Details
          </span>
          <Tag color={request.status === "open" ? "gold" : "green"}>
            {request.status.toUpperCase()}
          </Tag>
        </div>
      }
    >
      {/* --- Section 1: Request Overview --- */}
      <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
        <Descriptions
          title="Product Specifications"
          bordered
          size="small"
          column={{ xxl: 4, xl: 3, lg: 3, md: 2, sm: 1, xs: 1 }}
        >
          <Descriptions.Item label="Product Name" span={2}>
            <span className="font-semibold text-lg text-[#0A1A4E]">
              {request.productName}
            </span>
          </Descriptions.Item>
          <Descriptions.Item label="Target Price">
            {request.targetPrice ? `$${request.targetPrice}` : "Negotiable"}
          </Descriptions.Item>
          <Descriptions.Item label="Quantity">
            {request.quantity} Units
          </Descriptions.Item>
          <Descriptions.Item label="Region Preference">
            <EnvironmentOutlined /> {request.supplierRegion}
          </Descriptions.Item>
          <Descriptions.Item label="Deadline">
            <ClockCircleOutlined />{" "}
            {dayjs(request.deadline).format("MMM D, YYYY")}
          </Descriptions.Item>
          <Descriptions.Item label="Sample Required">
            {request.sampleRequired ? (
              <Tag color="orange">Yes</Tag>
            ) : (
              <Tag>No</Tag>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="Description" span={3}>
            {request.description}
          </Descriptions.Item>
        </Descriptions>
      </div>

      <Divider orientation="left">
        Supplier Quotes ({request.quotes?.length || 0})
      </Divider>

      {/* --- Section 2: Supplier Quotes Table --- */}
      {!request.quotes || request.quotes.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No quotes received from suppliers yet."
        />
      ) : (
        <Table
          dataSource={request.quotes}
          columns={quoteColumns}
          rowKey="_id"
          pagination={false}
          rowClassName={(record: any) =>
            record.status === "accepted" ? "bg-green-50" : ""
          }
        />
      )}

      {/* Optional: Additional info box */}
      <div className="mt-6 p-3 bg-blue-50 text-blue-800 rounded text-xs border border-blue-100">
        <Text strong>Note: </Text>
        Accepting a quote will notify the supplier to prepare the Proforma
        Invoice. You can communicate further details in the chat section.
      </div>
    </Modal>
  );
}

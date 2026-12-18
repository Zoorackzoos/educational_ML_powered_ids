// The four classes the model can output, in the order the backend reports them.
export const classColors = {
    "Normal": "#59a14f",
    "PortScan": "#4e79a7",
    "Brute Force": "#f28e2b",
    "DoS/DDoS": "#e15759",
};

export const classNames = Object.keys(classColors);

export const attackDescriptions = [
    {
        name: "PortScan",
        text: "The process of probing network ports to determine which are open or available.",
    },
    {
        name: "Brute Force",
        text: "An attack in which a malicious actor uses software to test every combination of usernames or passwords to break into a system.",
    },
    {
        name: "DoS/DDoS",
        text: "A cybersecurity attack that uses one/multiple devices to flood a network with traffic in an attempt to overload it and shut it down.",
    },
];

// Popups behind the little "i" buttons in the alerts table header.
export const infoPopups = {
    protocol: {
        title: "What is a Protocol?",
        text: "A protocol is a set of standardized rules that defines how a device will format, transport, and receive data across a network.\n\nFor example, HTTPS is the protocol that is used to securely transport webpage data across a network.",
    },
    ip: {
        title: "What is IP?",
        text: "Internet Protocol (IP) is a network interface address that is used for transporting data across a network.\n\nSource IP is the address that the data was transported from.\n\nDestination IP is the address that the data was transported to.\n\nThis is how computers can find each other over long distances to send data.",
    },
    port: {
        title: "What is a Port?",
        text: "A port is a virtual endpoint that pairs an IP and a protocol to send and receive data on a network. Different ports are meant to handle different kinds of traffic.\n\nThis is how computers handle multiple different types of traffic such as email and web services.",
    },
};

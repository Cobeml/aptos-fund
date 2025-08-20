Hello! I am creating the project specified below on Aptos. Please give me a guide for setting up on Aptos and creating this project. Give me the projects structure and contract code.

Use Aptos Fungible Asset Standard for the smart contracts and MCP for everything.

Product Specification Document Product Name: FundSmart

Overview: FundSmart is a decentralized application (dApp) designed to facilitate peer-to-peer funding for specific projects or causes, ensuring that funds are used transparently and according to predefined conditions. The application leverages smart contracts to enforce spending limitations, making it suitable for initiatives such as disaster relief, political campaigns, or community projects.

Objectives:

To create a platform where users can post funding requests for specific projects or causes. To implement smart contracts that enforce rules on how funds can be spent. To enhance transparency and trust in the funding process by allowing users to track fund usage. Target Users:

Individuals or organizations seeking funding for specific projects (e.g., hurricane relief, political campaigns). Donors looking for a secure and transparent way to contribute to causes they care about. Key Features:

User Registration:

Users can create accounts to post funding requests or contribute to existing requests. Verification process for users to ensure legitimacy. Funding Request Creation:

Users can create funding requests by providing details such as: Project title Description Funding goal Spending limitations (e.g., specific wallets for fund allocation) Deadline for funding Smart Contract Integration:

Each funding request will be linked to a smart contract that: Defines how funds can be spent. Ensures funds are only transferred to approved wallets. Implements conditions for fund release based on milestones or project completion. Donation Mechanism:

Users can view active funding requests and contribute funds directly through the app. Options for one-time or recurring donations. Transparency Dashboard:

A dashboard for donors to track the status of their contributions and see how funds are being utilized. Real-time updates on fund allocation and project progress. Admin Controls:

Admins can manage funding requests, approve or deny requests, and monitor overall platform activity. Ability to modify spending limitations if necessary, with proper checks in place. Technical Requirements:

Blockchain Platform:

Utilize Aptos for smart contract deployment and transaction management. Frontend Development:

User-friendly interface built using React or similar frameworks. Responsive design for mobile and desktop users. Backend Development:

Server-side logic to handle user authentication, funding request management, and interaction with the blockchain. Use of Node.js or similar technologies for backend services. Database:

A database to store user profiles, funding requests, and transaction history (e.g., MongoDB). Security:

Implement security measures to protect user data and funds. Regular audits of smart contracts to ensure they are free from vulnerabilities. Timeline:

Phase 1: Research and Design (2 weeks) Phase 2: Development of Core Features (6 weeks) Phase 3: Testing and QA (2 weeks) Phase 4: Launch and User Feedback (2 weeks) Success Metrics:

Number of funding requests created and successfully funded. User engagement metrics (e.g., daily active users, repeat donors). Feedback from users regarding the transparency and ease of use of the platform. Conclusion: FundSmart aims to revolutionize the way funding is approached by ensuring transparency and accountability through the use of smart contracts. By focusing on specific projects and enforcing spending limitations, the platform can foster trust between donors and recipients, ultimately leading to more successful funding outcomes
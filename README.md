# Mahirash – SmartImage AWS-Based Image Optimization System

## Project Overview

Mahirash is a responsive perfume e-commerce web application built using React, Vite, Node.js, Express, and MongoDB.

The project also implements an AWS-based image optimization system called SmartImage. It uses AWS Lambda and Sharp to resize and compress product images, Amazon S3 to store images, and CloudFront to deliver optimized images efficiently.

The application is deployed on AWS EC2 using Docker, with GitHub Actions for automated deployment.

## Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- HTML
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB

**AWS & DevOps**
- AWS EC2
- Amazon S3
- AWS Lambda
- Amazon CloudFront
- AWS IAM
- Docker
- GitHub Actions
- Linux

## AWS Image Optimization Architecture

```text
       Product Image Upload
                |
                v
        Original S3 Bucket
                |
                v
           AWS Lambda
          (Sharp Library)
                |
                v
       Optimized S3 Bucket
                |
                v
          CloudFront
                |
                v
          Website Images
```

## DevOps Implementation

### 1. AWS S3
- Created separate S3 buckets for original and optimized images.
- Stored product images in Amazon S3.

### 2. AWS Lambda
- Created a Lambda function using Node.js.
- Integrated Sharp for image resizing and compression.
- Processed images and stored optimized versions in the destination S3 bucket.

### 3. Amazon CloudFront
- Configured CloudFront for optimized image delivery.
- Integrated CloudFront URLs into the frontend application.

### 4. AWS EC2 and Docker
- Launched an AWS EC2 instance.
- Installed and configured Docker.
- Containerized and deployed the Mahirash application.
- Configured the application to run on port 80.

### 5. GitHub Actions CI/CD
- Configured a self-hosted GitHub Actions runner on EC2.
- Created a deployment workflow using `deploy.yml`.
- Automated Docker image building and container deployment.
- Verified application health after deployment.

## Application Features

- Responsive perfume storefront.
- Product catalog and shopping cart.
- User registration and login.
- Wishlist and order management.
- Admin operations.
- MongoDB database integration.
- Product image optimization and delivery.

## Run Locally

**Prerequisites**
- Node.js 20+
- MongoDB Community or MongoDB Atlas
- npm

**Installation**

```bash
git clone https://github.com/sonikasharma01/Mahirash.git

cd Mahirash

npm install
```

Configure environment variables by copying `.env.example` to `.env` and adding the required MongoDB connection string and JWT secret.

Start the application:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

API Health Check: `http://localhost:5000/api/health`

Build the frontend:

```bash
npm run build
```

## Learning Outcomes

- Hands-on experience with AWS cloud services.
- Automated image processing using AWS Lambda.
- Image storage and delivery using S3 and CloudFront.
- Application containerization using Docker.
- CI/CD pipeline implementation using GitHub Actions.
- Linux server management and AWS EC2 deployment.
- Integration of frontend and backend services.

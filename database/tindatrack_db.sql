/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.19-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: tindatrack_db
-- ------------------------------------------------------
-- Server version	10.11.19-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `tindatrack_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `tindatrack_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `tindatrack_db`;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `customerId` int(11) NOT NULL AUTO_INCREMENT,
  `customerName` varchar(100) NOT NULL,
  `phoneNumber` varchar(11) NOT NULL,
  PRIMARY KEY (`customerId`),
  UNIQUE KEY `IDX_3e418bff40d3abac5642cd5d39` (`phoneNumber`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES
(1,'Aling Nena','09123456789'),
(2,'Mang Tonyo','09987654321'),
(3,'Ate Joy','09171234567');
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `productId` int(11) NOT NULL AUTO_INCREMENT,
  `productName` varchar(100) NOT NULL,
  `price` decimal(8,2) NOT NULL,
  `stockQty` int(11) NOT NULL DEFAULT 0,
  `reorderLevel` int(11) NOT NULL DEFAULT 5,
  PRIMARY KEY (`productId`),
  UNIQUE KEY `IDX_270b1a4eb00eebe56b528e909f` (`productName`),
  CONSTRAINT `CHK_products_price` CHECK (`price` > 0),
  CONSTRAINT `CHK_products_stockQty` CHECK (`stockQty` >= 0),
  CONSTRAINT `CHK_products_reorderLevel` CHECK (`reorderLevel` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES
(1,'Lucky Me Pancit Canton',15.00,40,10),
(2,'Coke Mismo 300ml',20.00,8,10),
(3,'Bear Brand Powdered Milk 33g',14.00,30,10),
(4,'Nescafe 3in1 Original',9.00,50,15),
(5,'Skyflakes Crackers',8.00,36,12),
(6,'Argentina Corned Beef 150g',42.00,12,5),
(7,'Safeguard Soap 60g',30.00,4,5),
(8,'Surf Powder Detergent 65g',12.00,25,10),
(9,'Kopiko Blanca Twin Pack',16.00,20,8),
(10,'Datu Puti Vinegar 200ml',18.00,15,5);
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_items`
--

DROP TABLE IF EXISTS `sale_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_items` (
  `saleItemId` int(11) NOT NULL AUTO_INCREMENT,
  `saleId` int(11) NOT NULL,
  `productId` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `unitPrice` decimal(8,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  PRIMARY KEY (`saleItemId`),
  KEY `FK_c642be08de5235317d4cf3deb40` (`saleId`),
  KEY `FK_d675aea38a16313e844662c48f8` (`productId`),
  CONSTRAINT `FK_c642be08de5235317d4cf3deb40` FOREIGN KEY (`saleId`) REFERENCES `sales` (`saleId`) ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT `FK_d675aea38a16313e844662c48f8` FOREIGN KEY (`productId`) REFERENCES `products` (`productId`) ON UPDATE NO ACTION,
  CONSTRAINT `CHK_sale_items_quantity` CHECK (`quantity` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_items`
--

LOCK TABLES `sale_items` WRITE;
/*!40000 ALTER TABLE `sale_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `sale_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales`
--

DROP TABLE IF EXISTS `sales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales` (
  `saleId` int(11) NOT NULL AUTO_INCREMENT,
  `userId` int(11) NOT NULL,
  `customerId` int(11) DEFAULT NULL,
  `saleDate` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `paymentType` varchar(5) NOT NULL,
  `totalAmount` decimal(10,2) NOT NULL,
  PRIMARY KEY (`saleId`),
  KEY `FK_52ff6cd9431cc7687c76f935938` (`userId`),
  KEY `FK_3a92cf6add00043cef9833db1cd` (`customerId`),
  CONSTRAINT `FK_3a92cf6add00043cef9833db1cd` FOREIGN KEY (`customerId`) REFERENCES `customers` (`customerId`) ON UPDATE NO ACTION,
  CONSTRAINT `FK_52ff6cd9431cc7687c76f935938` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON UPDATE NO ACTION,
  CONSTRAINT `CHK_sales_paymentType` CHECK (`paymentType` in ('Cash','Utang')),
  CONSTRAINT `CHK_sales_totalAmount` CHECK (`totalAmount` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales`
--

LOCK TABLES `sales` WRITE;
/*!40000 ALTER TABLE `sales` DISABLE KEYS */;
/*!40000 ALTER TABLE `sales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `userId` int(11) NOT NULL AUTO_INCREMENT,
  `fullName` varchar(100) NOT NULL,
  `username` varchar(30) NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `role` varchar(10) NOT NULL,
  PRIMARY KEY (`userId`),
  UNIQUE KEY `IDX_fe0bb3f6520ee0469504521e71` (`username`),
  CONSTRAINT `CHK_users_role` CHECK (`role` in ('Owner','Cashier'))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES
(1,'Store Owner','owner','$2b$10$AsF/1kNPZU4zjjUsXAATWOqktmg1EGggnmLCLApD49NpHTBVf5IdW','Owner'),
(2,'Store Cashier','cashier','$2b$10$0LjCYZXRy8HJbxDJ31tm4exDC1HAC0O2g3w/1r33EIM4UgEYrZKQK','Cashier');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `utang`
--

DROP TABLE IF EXISTS `utang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `utang` (
  `utangId` int(11) NOT NULL AUTO_INCREMENT,
  `customerId` int(11) NOT NULL,
  `saleId` int(11) NOT NULL,
  `amountDue` decimal(10,2) NOT NULL,
  `amountPaid` decimal(10,2) NOT NULL DEFAULT 0.00,
  `dueDate` date NOT NULL,
  `status` varchar(6) NOT NULL DEFAULT 'Unpaid',
  PRIMARY KEY (`utangId`),
  UNIQUE KEY `REL_358b00a8af0bf81c6e86aa5ae9` (`saleId`),
  KEY `FK_1494f206b5d09b8b7465fbb76e3` (`customerId`),
  CONSTRAINT `FK_1494f206b5d09b8b7465fbb76e3` FOREIGN KEY (`customerId`) REFERENCES `customers` (`customerId`) ON UPDATE NO ACTION,
  CONSTRAINT `FK_358b00a8af0bf81c6e86aa5ae94` FOREIGN KEY (`saleId`) REFERENCES `sales` (`saleId`) ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT `CHK_utang_amountDue` CHECK (`amountDue` > 0),
  CONSTRAINT `CHK_utang_amountPaid` CHECK (`amountPaid` >= 0 and `amountPaid` <= `amountDue`),
  CONSTRAINT `CHK_utang_status` CHECK (`status` in ('Unpaid','Paid'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `utang`
--

LOCK TABLES `utang` WRITE;
/*!40000 ALTER TABLE `utang` DISABLE KEYS */;
/*!40000 ALTER TABLE `utang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'tindatrack_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed

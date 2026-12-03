package com.mejwani.repository;

import com.mejwani.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByHotelId(Long hotelId);

    @Query("""
            SELECT DISTINCT o FROM Order o
            LEFT JOIN FETCH o.table
            LEFT JOIN FETCH o.items oi
            LEFT JOIN FETCH oi.menuItem
            WHERE o.hotel.id = :hotelId AND o.status = :status
            ORDER BY o.createdAt DESC
            """)
    List<Order> findByHotelIdAndStatus(@Param("hotelId") Long hotelId, @Param("status") String status);

    @Query("""
            SELECT DISTINCT o FROM Order o
            LEFT JOIN FETCH o.table
            LEFT JOIN FETCH o.items oi
            LEFT JOIN FETCH oi.menuItem
            WHERE o.table.id = :tableId
            ORDER BY o.createdAt DESC
            """)
    List<Order> findByTableId(@Param("tableId") Long tableId);

    @Query("""
            SELECT DISTINCT o FROM Order o
            LEFT JOIN FETCH o.table
            LEFT JOIN FETCH o.items oi
            LEFT JOIN FETCH oi.menuItem
            WHERE o.hotel.id = :hotelId
            ORDER BY o.createdAt DESC
            """)
    List<Order> findByHotelIdOrderByCreatedAtDesc(@Param("hotelId") Long hotelId);

    @Query("""
            SELECT DISTINCT o FROM Order o
            LEFT JOIN FETCH o.table
            LEFT JOIN FETCH o.items oi
            LEFT JOIN FETCH oi.menuItem
            WHERE o.hotel.id = :hotelId AND o.createdAt BETWEEN :start AND :end
            ORDER BY o.createdAt DESC
            """)
    List<Order> findByHotelIdAndDateRange(@Param("hotelId") Long hotelId,
                                          @Param("start") LocalDateTime start,
                                          @Param("end") LocalDateTime end);

    @Query("""
            SELECT DISTINCT o FROM Order o
            LEFT JOIN FETCH o.table
            LEFT JOIN FETCH o.items oi
            LEFT JOIN FETCH oi.menuItem
            WHERE o.hotel.id = :hotelId
              AND (o.status IS NULL OR UPPER(o.status) NOT IN ('COMPLETED', 'CANCELLED', 'PAID'))
            ORDER BY o.createdAt ASC
            """)
    List<Order> findActiveOrders(@Param("hotelId") Long hotelId);

    @Query("""
            SELECT DISTINCT o FROM Order o
            LEFT JOIN FETCH o.table
            LEFT JOIN FETCH o.items oi
            LEFT JOIN FETCH oi.menuItem
            WHERE o.id = :id
            """)
    Optional<Order> findByIdWithDetails(@Param("id") Long id);
}
package com.smartedu.security;

import com.smartedu.model.User;
import com.smartedu.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;

@Service
public class CustomUserDetailsService implements UserDetailsService {

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private com.smartedu.repository.ParentRepository parentRepository;

        @Autowired
        private com.smartedu.repository.StudentRepository studentRepository;

        @Override
        @Transactional
        public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {
                System.out.println("DEBUG: CustomUserDetailsService loading: " + identifier);

                // 0. Check for Explicit Parent Login (Prefixed from Token: PARENT:<RollNo>)
                if (identifier.startsWith("PARENT:")) {
                        String rollNumber = identifier.substring(7);
                        System.out.println("DEBUG: Explicit Parent Login for Roll: " + rollNumber);

                        // 1. Find Student by Roll Number
                        com.smartedu.model.Student student = studentRepository.findByRollNumber(rollNumber)
                                        .orElse(null);
                        if (student == null) {
                                throw new UsernameNotFoundException("Student not found for Roll: " + rollNumber);
                        }

                        // 2. Find Parent by Student's Parent Email
                        com.smartedu.model.Parent parent = parentRepository.findByEmail(student.getParentEmail())
                                        .orElse(null);
                        if (parent != null) {
                                // Return User with USERNAME = ROLL_NUMBER (so Controller knows which student)
                                return new org.springframework.security.core.userdetails.User(
                                                rollNumber, // <--- Username is now Roll Number
                                                parent.getPasswordHash(),
                                                parent.isEnabled(),
                                                true, true, true,
                                                Collections.singletonList(new SimpleGrantedAuthority("ROLE_PARENT")));
                        } else {
                                throw new UsernameNotFoundException(
                                                "Parent account not found for student: " + rollNumber);
                        }
                }
                // 1. Try regular User (Student/Staff)
                User user = userRepository.findByUsername(identifier)
                                .or(() -> userRepository.findByEmail(identifier))
                                .orElse(null);

                if (user != null) {
                        System.out.println("DEBUG: Found User (Student/Staff): " + user.getUsername() + " Role: "
                                        + user.getRole());
                        return new org.springframework.security.core.userdetails.User(
                                        user.getUsername(),
                                        user.getPasswordHash(),
                                        user.isEnabled(),
                                        true, true, true,
                                        Collections.singletonList(new SimpleGrantedAuthority(user.getRole().name())));
                }

                // 2. Try Parent Entity
                com.smartedu.model.Parent parent = parentRepository.findByEmail(identifier).orElse(null);
                if (parent != null) {
                        System.out.println("DEBUG: Found Parent: " + parent.getEmail());
                        return new org.springframework.security.core.userdetails.User(
                                        parent.getEmail(),
                                        parent.getPasswordHash(),
                                        parent.isEnabled(),
                                        true, true, true,
                                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_PARENT")));
                }

                throw new UsernameNotFoundException("User not found with identifier : " + identifier);
        }

        @Transactional
        public UserDetails loadUserById(Long id) {
                User user = userRepository.findById(id).orElseThrow(
                                () -> new UsernameNotFoundException("User not found with id : " + id));

                return new org.springframework.security.core.userdetails.User(
                                user.getEmail(),
                                user.getPasswordHash(),
                                user.isEnabled(),
                                true,
                                true,
                                true,
                                Collections.singletonList(new SimpleGrantedAuthority(user.getRole().name())));
        }
}

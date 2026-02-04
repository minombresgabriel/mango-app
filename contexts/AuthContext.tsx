
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Household, UserProfile } from '../types';
import { v4 as uuidv4 } from 'uuid';

// households will be stored in LS like: { "household-id-1": { ...householdData } }
// user profiles will be stored in LS like: { "user-email-1": "household-id-1" }

interface AuthContextType {
  currentUser: UserProfile | null;
  household: Household | null;
  login: (identifier: string) => void;
  logout: () => void;
  createHousehold: (householdName: string) => void;
  inviteMember: (email: string) => void;
  updateUser: (updatedData: Partial<Omit<UserProfile, 'id' | 'role'>>) => void;
  isFamilyMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getStoredHouseholds = (): Record<string, Household> => {
    const stored = localStorage.getItem('one-dollar-households');
    return stored ? JSON.parse(stored) : {};
};

const getStoredUserMap = (): Record<string, string> => {
    const stored = localStorage.getItem('one-dollar-user-map');
    return stored ? JSON.parse(stored) : {};
};

// Fixed: Explicitly typed as React.FC with children to allow JSX usage with children in strict environments
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);

  const loadSession = useCallback((userIdentifier: string) => {
    const households = getStoredHouseholds();
    const userMap = getStoredUserMap();
    const householdId = userMap[userIdentifier];
    const userHousehold = householdId ? households[householdId] : null;

    if (userHousehold) {
        const userProfile = userHousehold.members.find(m => m.id === userIdentifier);
        if (userProfile) {
            setCurrentUser(userProfile);
            setHousehold(userHousehold);
        }
    } else {
        // Solo user
        const soloProfile: UserProfile = { id: userIdentifier, name: userIdentifier === 'guest' ? 'Guest' : userIdentifier.split('@')[0], role: 'admin' };
        const soloHousehold: Household = { id: userIdentifier, name: `${soloProfile.name}'s Budget`, members: [soloProfile]};
        setCurrentUser(soloProfile);
        setHousehold(soloHousehold);
    }
  }, []);

  useEffect(() => {
    const storedUserIdentifier = localStorage.getItem('one-dollar-user');
    if (storedUserIdentifier) {
      loadSession(storedUserIdentifier);
    }
  }, [loadSession]);

  const login = (identifier: string) => {
    if (identifier.trim()) {
        localStorage.setItem('one-dollar-user', identifier);
        localStorage.removeItem('one-dollar-last-user');
        loadSession(identifier);
    }
  };

  const logout = () => {
    const lastUserEmail = localStorage.getItem('one-dollar-user');
    if (lastUserEmail) {
        localStorage.setItem('one-dollar-last-user', lastUserEmail);
    }
    localStorage.removeItem('one-dollar-user');
    setCurrentUser(null);
    setHousehold(null);
    window.location.reload();
  };
  
  // A household is considered "Family Mode" if its ID is not the same as the user's ID.
  // A solo user's household ID is their own ID. A created household gets a unique UUID.
  const isFamilyMode = household && currentUser ? household.id !== currentUser.id : false;

  const updateUser = (updatedData: Partial<Omit<UserProfile, 'id' | 'role'>>) => {
      if (!currentUser || !household) return;

      const updatedUser = { ...currentUser, ...updatedData };
      const updatedMembers = household.members.map(m => m.id === currentUser.id ? updatedUser : m);
      const updatedHousehold = { ...household, members: updatedMembers };

      if(isFamilyMode) {
          const households = getStoredHouseholds();
          households[household.id] = updatedHousehold;
          localStorage.setItem('one-dollar-households', JSON.stringify(households));
      }

      setCurrentUser(updatedUser);
      setHousehold(updatedHousehold);
  };

  const createHousehold = (householdName: string) => {
      if (!currentUser || isFamilyMode) {
        alert("Cannot create a household. You might already be in one.");
        return;
      }

      const newHouseholdId = uuidv4();
      const adminProfile: UserProfile = { ...currentUser, role: 'admin' };
      const newHousehold: Household = {
          id: newHouseholdId,
          name: householdName,
          members: [adminProfile]
      };
      
      // Persist to Local Storage
      const households = getStoredHouseholds();
      households[newHousehold.id] = newHousehold;
      localStorage.setItem('one-dollar-households', JSON.stringify(households));

      const userMap = getStoredUserMap();
      userMap[currentUser.id] = newHousehold.id;
      localStorage.setItem('one-dollar-user-map', JSON.stringify(userMap));
      
      // Update React State atomically
      setCurrentUser(adminProfile);
      setHousehold(newHousehold);
      
      alert("Household created! You are now in a new, shared budget. Add income sources and invite members to get started.");
  };

  const inviteMember = (email: string) => {
      if (!household || !currentUser || currentUser.role !== 'admin') return;

      const userExists = household.members.some(m => m.id === email);
      if (userExists) {
          alert('User is already a member of this household.');
          return;
      }
      
      const newMember: UserProfile = { id: email, name: email.split('@')[0], role: 'member' };
      const updatedHousehold = { ...household, members: [...household.members, newMember]};

      // Persist to Local Storage
      const households = getStoredHouseholds();
      households[updatedHousehold.id] = updatedHousehold;
      localStorage.setItem('one-dollar-households', JSON.stringify(households));

      const userMap = getStoredUserMap();
      userMap[email] = household.id;
      localStorage.setItem('one-dollar-user-map', JSON.stringify(userMap));

      // Update React state
      setHousehold(updatedHousehold);
      
      alert(`Invitation sent to ${email}. They can now log in to join your household.`);
  };
  
  const value = { currentUser, household, login, logout, createHousehold, inviteMember, updateUser, isFamilyMode };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

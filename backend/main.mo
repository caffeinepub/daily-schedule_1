import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  type Event = {
    id : Text;
    title : Text;
    description : Text;
    startTime : Time.Time;
    endTime : Time.Time;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let eventsByUser = Map.empty<Principal, Map.Map<Text, Event>>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Event Management Functions
  public shared ({ caller }) func createEvent(id : Text, title : Text, description : Text, startTime : Time.Time, endTime : Time.Time) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create events");
    };

    let newEvent : Event = {
      id;
      title;
      description;
      startTime;
      endTime;
    };

    let userEvents = switch (eventsByUser.get(caller)) {
      case (null) {
        let map = Map.empty<Text, Event>();
        eventsByUser.add(caller, map);
        map;
      };
      case (?map) { map };
    };

    userEvents.add(id, newEvent);
  };

  public query ({ caller }) func getEvent(id : Text) : async Event {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view events");
    };

    switch (eventsByUser.get(caller)) {
      case (null) { Runtime.trap("No events found for user") };
      case (?userEvents) {
        switch (userEvents.get(id)) {
          case (null) { Runtime.trap("Event not found") };
          case (?event) { event };
        };
      };
    };
  };

  public query ({ caller }) func getAllEvents() : async [Event] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view events");
    };

    switch (eventsByUser.get(caller)) {
      case (null) { [] };
      case (?userEvents) {
        userEvents.values().toArray();
      };
    };
  };

  public shared ({ caller }) func updateEvent(id : Text, title : Text, description : Text, startTime : Time.Time, endTime : Time.Time) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update events");
    };

    switch (eventsByUser.get(caller)) {
      case (null) { Runtime.trap("No events found for user") };
      case (?userEvents) {
        if (not userEvents.containsKey(id)) {
          Runtime.trap("Event not found");
        };

        let updatedEvent : Event = {
          id;
          title;
          description;
          startTime;
          endTime;
        };

        userEvents.add(id, updatedEvent);
      };
    };
  };

  public shared ({ caller }) func deleteEvent(id : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete events");
    };

    switch (eventsByUser.get(caller)) {
      case (null) { Runtime.trap("No events found for user") };
      case (?userEvents) {
        if (not userEvents.containsKey(id)) {
          Runtime.trap("Event not found");
        };

        userEvents.remove(id);
      };
    };
  };
};

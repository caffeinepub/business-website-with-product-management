import Map "mo:core/Map";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type Product = {
    name : Text;
    description : Text;
    category : Text;
    price : Nat;
    media : ?Storage.ExternalBlob;
  };

  module Product {
    public func compare(p1 : Product, p2 : Product) : Order.Order {
      switch (Text.compare(p1.name, p2.name)) {
        case (#equal) { Nat.compare(p1.price, p2.price) };
        case (order) { order };
      };
    };

    public func toText(product : Product) : Text {
      product.name # " - " # product.description # " - " # product.category # " - " # product.price.toText();
    };
  };

  public type UserProfile = {
    name : Text;
  };

  let products = Map.empty<Nat, Product>();
  var nextProductId = 0;

  let productCategories = List.empty<Text>();
  var businessDescription : Text = "";
  var contactInfo : Text = "";
  var socialMediaLinks : [(Text, Text)] = [];

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  let userProfiles = Map.empty<Principal, UserProfile>();

  let hardcodedAdminPrincipal = Principal.fromText("cauw5-5whvy-4q7pq-4esqg-sexoz-zeru4-ikce3-7ognr-63ddk-haati-tqe");

  func isAdmin(_state : AccessControl.AccessControlState, caller : Principal) : Bool {
    caller == hardcodedAdminPrincipal or AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query func getAllProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query func getProductsByCategory(category : Text) : async [Product] {
    products.values().toArray().sort().filter(
      func(product) {
        product.category == category;
      }
    );
  };

  public query func getProduct(id : Nat) : async Product {
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) { product };
    };
  };

  public query func getAllCategories() : async [Text] {
    productCategories.toArray();
  };

  public query func getBusinessDescription() : async Text {
    businessDescription;
  };

  public query func getContactInfo() : async Text {
    contactInfo;
  };

  public query func getSocialMediaLinks() : async [(Text, Text)] {
    socialMediaLinks;
  };

  public shared ({ caller }) func addProduct(
    name : Text,
    description : Text,
    category : Text,
    price : Nat,
    media : ?Storage.ExternalBlob,
  ) : async Nat {
    if (not (isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let id = nextProductId;
    nextProductId += 1;

    let product : Product = {
      name;
      description;
      category;
      price;
      media;
    };

    products.add(id, product);

    // Add new category if it doesn't exist
    if (productCategories.toArray().find(func(cat) { Text.equal(cat, category) }) == null) {
      productCategories.add(category);
    };

    id;
  };

  public shared ({ caller }) func updateProductCategory(_id : Nat, _newCategory : Text) : async () {
    if (not (isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update product categories");
    };
    // Product update logic not requested
  };

  public shared ({ caller }) func updateShopDetails(description : Text, contact : Text, socialLinks : [(Text, Text)]) : async () {
    if (not (isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update shop details");
    };

    businessDescription := description;
    contactInfo := contact;
    socialMediaLinks := socialLinks;
  };
};
